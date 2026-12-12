'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const tool = require('../tools/index-ward-eddie-appearance.cjs');
const copy = value => JSON.parse(JSON.stringify(value));

function fixture(family = 'original') {
  const data = tool.baseline(), target = data.targets.find(item => item.family === family);
  const reference = target.references[0], source = reference.clip;
  const entry = { path: reference.path, originalSha256: target.originalSha256,
    lockedFingerprint: tool.fingerprint(tool.lockedClip(source)),
    src: 'assets/companions/ward-eddie-appearance/source/test-approved.png',
    sourceFile: 'test-approved.png', sourceSha256: 'e'.repeat(64), cropExtensions: {} };
  return { ...data, target, reference, source, entry,
    program: tool.encodeAppearance({ revision: 'test', complete: false, entries: [entry] }) };
}
function get(context, keys) { return keys.reduce((value, key) => value[key], context.window); }

test('appearance changes source identity while preserving complete motion metadata and the original Ai object', () => {
  for (const family of ['original', 'solo', 'pair']) {
    const fixtureData = fixture(family), { context, reference, entry, source, program } = fixtureData;
    const ai = context.window.CityWardOriginalFrames.one, aiSolo = context.window.CityWardNativeSoloFrames.one;
    const untouchedPair = copy(context.window.CityWardNativePairFrames);
    context.window.CityOmegaNativePairFrames = { sentinel: 'unchanged Omega' };
    const omega = context.window.CityOmegaNativePairFrames;
    vm.runInNewContext(program, context);
    const updated = get(context, reference.path);
    assert.equal(updated.src, entry.src); assert.equal(updated.sourceSha256, entry.sourceSha256);
    assert.deepEqual(copy(tool.lockedClip(updated)), copy(tool.lockedClip(source)));
    assert.equal(updated.frames, source.frames);
    assert.equal(context.window.CityWardOriginalFrames.one, ai);
    assert.equal(context.window.CityWardNativeSoloFrames.one, aiSolo);
    assert.equal(context.window.CityOmegaNativePairFrames, omega);
    if (family !== 'pair') assert.deepEqual(copy(context.window.CityWardNativePairFrames), untouchedPair);
  }
});

test('a reviewed crop extension preserves the absolute feet and every existing anatomical point', () => {
  const { targets } = tool.baseline();
  const frame = targets.find(target => target.id === 'eddie-base-da237f10').cells[15];
  const extended = tool.extendFrame(frame, { x: 938, y: frame.y, w: 301, h: frame.h }, 1254, 1254);
  assert.deepEqual(tool.absoluteRig(extended), tool.absoluteRig(frame));
  assert.equal(extended.anchorX, 149); assert.equal(frame.anchorX, 146);
  assert.throws(() => tool.extendFrame(frame, { x: frame.x + 1, y: frame.y, w: frame.w, h: frame.h }, 1254, 1254), /contain/);
  assert.throws(() => tool.extendFrame(frame, { x: frame.x - 9, y: frame.y, w: frame.w + 9, h: frame.h }, 1254, 1254), /eight/);
});

test('runtime crop extension uses the same fixed source geometry as the indexer', () => {
  const data = tool.baseline(), target = data.targets.find(value => value.id === 'eddie-base-da237f10');
  const reference = target.references[0], f = target.cells[15];
  const cropExtensions = { 15: { x: 938, y: f.y, w: 301, h: f.h } };
  const entry = { path: reference.path, originalSha256: target.originalSha256,
    lockedFingerprint: tool.fingerprint(tool.lockedClip(reference.clip)), src: 'approved.png', sourceFile: 'approved.png', sourceSha256: 'a'.repeat(64), cropExtensions };
  vm.runInNewContext(tool.encodeAppearance({ complete: false, entries: [entry] }), data.context);
  assert.deepEqual(copy(get(data.context, reference.path).frames[15]), tool.extendFrame(f, cropExtensions[15], 1254, 1254));
  assert.equal(get(data.context, reference.path).sourceScale, reference.clip.sourceScale);
});

test('stale geometry fails closed for the ward without changing original Ai or Omega', () => {
  const { context, reference, program } = fixture();
  const ai = context.window.CityWardOriginalFrames.one;
  context.window.CityOmegaNativePairFrames = { sentinel: true };
  const omega = context.window.CityOmegaNativePairFrames;
  get(context, reference.path).frames[0].anchorX += 1;
  assert.throws(() => vm.runInNewContext(program, context), /baseline mismatch/);
  assert.equal(context.window.CityWardEddieAppearance.status, 'error');
  assert.equal(context.window.CityWardOriginalFrames.eddie.base, null);
  assert.equal(context.window.CityWardOriginalFrames.one, ai);
  assert.equal(context.window.CityOmegaNativePairFrames, omega);
});

test('registration cannot infer approval from geometry or approve a different PNG hash', () => {
  const target = { id: 'pair-test', family: 'pair' }, audit = { incomingSha256: 'a'.repeat(64), completeFrames: true, genuineTransparency: true };
  const review = { sourceId: target.id, sha256: audit.incomingSha256, approvedBy: '/root', note: 'Parent reviewed the exact whole drawing.',
    appearanceApproved: true, geometryApproved: true, alphaApproved: true, aiPreservationReviewed: true };
  assert.doesNotThrow(() => tool.verifyReview(review, audit, target));
  assert.throws(() => tool.verifyReview({ ...review, sha256: 'b'.repeat(64) }, audit, target), /exact edited PNG/);
  assert.throws(() => tool.verifyReview({ ...review, aiPreservationReviewed: false }, audit, target), /exact edited PNG/);
  assert.throws(() => tool.verifyReview(review, { ...audit, completeFrames: false }, target), /clipped/);
});
