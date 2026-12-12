#!/usr/bin/env node
'use strict';

// Replace complete ward drawings while retaining the established animation rig.
// PNGs are copied verbatim; this tool never encodes or edits image pixels.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const previous = require('./index-ward-eddie-appearance.cjs');
const root = path.resolve(__dirname, '..');
const configFile = 'tools/ward-art-restoration-sources.json';
const { fingerprint, lockedClip, absoluteRig } = previous;
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = file => fs.readFileSync(path.join(root, file));
const json = file => JSON.parse(read(file).toString('utf8'));
const manifests = [
  'assets/companion-ward-original-frames.js',
  'assets/companion-ward-native-solo-frames.js',
  'assets/companion-ward-native-pair-frames.js',
  'assets/companion-ward-eddie-appearance.js'
];

function record(file) {
  const bytes = read(file);
  return { path: file, sha256: sha(bytes), bytes: bytes.length };
}

function regionAt(grid, index) {
  const columns = grid.xCuts.length - 1;
  const row = Math.floor(index / columns), column = index % columns;
  return { x: grid.xCuts[column], y: grid.yCuts[row],
    w: grid.xCuts[column + 1] - grid.xCuts[column],
    h: grid.yCuts[row + 1] - grid.yCuts[row] };
}

function baseline() {
  const context = { window: {} };
  for (const file of manifests) vm.runInNewContext(read(file).toString('utf8'), context, { filename: file });
  const original = json('tools/ward-original-sources.json');
  const native = json('tools/ward-native-motion-sources.json');
  const appearance = json('tools/ward-eddie-appearance-sources.json');
  const descriptors = new Map();
  const originalDescriptor = source => ({ source, grid: { xCuts: original.gridEdges, yCuts: original.gridEdges } });
  for (const source of original.sources.filter(source => source.status === 'active'))
    descriptors.set(original.sourceDirectory + '/' + source.file, originalDescriptor(source));
  for (const source of native.sources)
    descriptors.set(native.sourceDirectory + '/' + source.file, { source, grid: source.grid });
  for (const item of appearance.sources) {
    const source = original.sources.find(source => source.id === item.id) || native.sources.find(source => source.id === item.id);
    descriptors.set(appearance.sourceDirectory + '/' + item.replacement.file,
      original.sources.includes(source) ? originalDescriptor(source) : { source, grid: source.grid });
  }
  const targets = new Map();
  function add(reference, raw, actor) {
    if (!targets.has(raw.src)) {
      const descriptor = descriptors.get(raw.src);
      if (!descriptor) throw new Error('Unknown ward source: ' + raw.src);
      const actual = record(raw.src);
      if (actual.sha256 !== raw.sourceSha256) throw new Error('Source hash mismatch: ' + raw.src);
      targets.set(raw.src, { id: descriptor.source.id, family: 'ward', actor, retained: false,
        originalPath: raw.src, originalSha256: actual.sha256,
        width: descriptor.source.width, height: descriptor.source.height,
        sourceScale: raw.sourceScale, source: descriptor.source, sourceGrid: descriptor.grid,
        references: [], cells: [], authoredCells: 16 });
    }
    const target = targets.get(raw.src);
    if (raw.sourceScale !== target.sourceScale) throw new Error('Inconsistent source scale: ' + target.id);
    target.references.push({ path: reference, raw, active: reference.at(-1) !== 'ed_tidy_bed' });
    for (const frame of raw.frames)
      if (!target.cells.some(cell => cell.sourceFrame === frame.sourceFrame)) target.cells.push(frame);
  }
  const w = context.window;
  for (const actor of ['one', 'eddie']) {
    const profile = w.CityWardOriginalFrames[actor];
    add(['CityWardOriginalFrames', actor, 'base'], profile.base, actor);
    for (const group of ['clips', 'transitions']) for (const [key, raw] of Object.entries(profile[group]))
      add(['CityWardOriginalFrames', actor, group, key], raw, actor);
    for (const [key, raw] of Object.entries(w.CityWardNativeSoloFrames[actor].clips))
      add(['CityWardNativeSoloFrames', actor, 'clips', key], raw, actor);
  }
  for (const [key, raw] of Object.entries(w.CityWardNativePairFrames.types))
    add(['CityWardNativePairFrames', 'types', key], raw, 'pair');
  for (const target of targets.values()) {
    target.cells.sort((a, b) => a.sourceFrame - b.sourceFrame);
    target.grid = target.cells.map(frame => {
      const row = Math.floor(frame.sourceFrame / 4), column = frame.sourceFrame % 4;
      const source = target.source;
      const override = source.cellOverrides?.[row + ':' + column] || source.frameHints?.[row + ':' + column]?.region;
      const grid = source.rows[row]?.xCuts ? { xCuts: source.rows[row].xCuts, yCuts: target.sourceGrid.yCuts } : target.sourceGrid;
      return override || regionAt(grid, frame.sourceFrame);
    });
    target.geometrySha256 = sha(JSON.stringify(target.references.map(value => ({ path: value.path, raw: lockedClip(value.raw) }))));
  }
  const result = [...targets.values()];
  const registeredCells = result.reduce((n, source) => n + source.cells.length, 0);
  const activeCells = result.reduce((n, source) => n + source.references.filter(reference => reference.active)
    .reduce((count, reference) => count + reference.raw.frames.length, 0), 0);
  if (result.length !== 24 || registeredCells !== 384 || activeCells !== 380)
    throw new Error('Expected 24 ward sheets, 384 registered drawings and 380 active cells.');
  return { context, targets: result };
}

function inspectionGrid(target) {
  // Existing cross-cell sleeping poses own their reviewed crop; a nominal grid
  // border must not mistake their hair for clipped pixels in the preceding cell.
  return target.grid.map((region, index) => {
    const own = target.cells[index];
    let left = region.x, top = region.y, right = region.x + region.w, bottom = region.y + region.h;
    for (const other of target.cells) if (other !== own) {
      const crossesY = other.y < bottom && other.y + other.h > top;
      if (crossesY && other.x >= own.x + own.w) right = Math.min(right, other.x);
      if (crossesY && other.x + other.w <= own.x) left = Math.max(left, other.x + other.w);
      const crossesX = other.x < right && other.x + other.w > left;
      if (crossesX && other.y >= own.y + own.h) bottom = Math.min(bottom, other.y);
      if (crossesX && other.y + other.h <= own.y) top = Math.max(top, other.y + other.h);
    }
    if (right <= left || bottom <= top) throw new Error('Invalid crop ownership: ' + target.id);
    return { x: left, y: top, w: right - left, h: bottom - top };
  });
}

function inspect(target, incoming, cropExtensions = {}) {
  return previous.inspect({ ...target, grid: inspectionGrid(target) }, incoming, cropExtensions);
}

function verify(config, data) {
  if (config.scope !== 'eddie-ai-ward' || config.sources.length !== 24 ||
      config.expected.authoredCells !== 384 || config.expected.activeCells !== 380)
    throw new Error('The ward restoration inventory is incomplete.');
  for (const file of config.protectedFiles) {
    const actual = record(file.path);
    if (actual.sha256 !== file.sha256 || actual.bytes !== file.bytes) throw new Error('Protected source changed: ' + file.path);
  }
  const ids = new Set();
  for (const source of config.sources) {
    if (ids.has(source.id)) throw new Error('Duplicate source: ' + source.id);
    ids.add(source.id);
    const target = data.targets.find(target => target.id === source.id);
    if (!target || ['actor', 'originalPath', 'originalSha256', 'width', 'height', 'sourceScale', 'geometrySha256']
      .some(key => source[key] !== target[key])) throw new Error('Baseline changed: ' + source.id);
    const replacement = source.replacement, review = source.qualityReview;
    if (!replacement || !review || review.sourceId !== source.id || review.sha256 !== replacement.sha256 ||
        review.originalSha256 !== source.originalSha256 || review.authoredCellsInspected !== 16 ||
        !['cleanFills', 'identity', 'lastRow', 'transparency', 'sourceAndCompositeReview'].every(key => review[key] === true))
      throw new Error('Exact-source visual review missing: ' + source.id);
    if (config.prohibitedCandidates.some(item => item.sha256 === replacement.sha256))
      throw new Error('Rejected candidate selected: ' + source.id);
    const file = config.sourceDirectory + '/' + replacement.file, actual = record(file);
    if (actual.sha256 !== replacement.sha256 || actual.bytes !== replacement.bytes)
      throw new Error('Restored PNG changed: ' + source.id);
    const audit = inspect(target, path.join(root, file), replacement.cropExtensions);
    if (!audit.completeFrames || !audit.genuineTransparency) throw new Error('Frame/alpha audit failed: ' + source.id);
    if (sha(JSON.stringify(audit)) !== replacement.geometryAuditSha256) throw new Error('Stale geometry audit: ' + source.id);
  }
}

function applyRestoration(restoration) {
  const state = window.CityWardArtRestoration = { ...restoration, status: 'inactive' };
  if (!restoration.enabled) return;
  const names = ['CityWardOriginalFrames', 'CityWardNativeSoloFrames', 'CityWardNativePairFrames'];
  function at(object, keys) { return keys.reduce((value, key) => value?.[key], object); }
  function put(object, keys, value) {
    const [key, ...rest] = keys;
    return { ...object, [key]: rest.length ? put(object[key], rest, value) : value };
  }
  function fingerprint(value) {
    const text = JSON.stringify(value); let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(16).padStart(8, '0');
  }
  function lockedClip(value) {
    const result = { ...value }; delete result.src; delete result.sourceFile; delete result.sourceSha256;
    return result;
  }
  function extend(frame, rect) {
    if (!rect) return frame;
    const dx = frame.x - rect.x, dy = frame.y - rect.y;
    const result = { ...frame, ...rect, anchorX: frame.anchorX + dx, anchorY: frame.anchorY + dy };
    for (const key of ['body', 'head', 'hands', 'ai', 'eddie', 'aiAnchor', 'eddieAnchor', 'hug'])
      if (frame[key]) result[key] = { ...frame[key], x: frame[key].x + dx, y: frame[key].y + dy };
    return result;
  }
  try {
    let next = Object.fromEntries(names.map(name => [name, window[name]]));
    if (names.some(name => !next[name])) throw new Error('Ward restoration requires all source manifests.');
    for (const entry of restoration.entries) {
      if (!names.includes(entry.path[0])) throw new Error('A restoration entry is outside the ward.');
      const raw = at(window, entry.path);
      if (!raw || raw.sourceSha256 !== entry.originalSha256 || fingerprint(lockedClip(raw)) !== entry.fingerprint)
        throw new Error('Ward restoration baseline mismatch: ' + entry.path.join('.'));
      const changed = { ...raw, src: entry.src, sourceSha256: entry.sourceSha256 };
      if (Object.prototype.hasOwnProperty.call(raw, 'sourceFile')) changed.sourceFile = entry.sourceFile;
      if (Object.keys(entry.cropExtensions).length)
        changed.frames = raw.frames.map(frame => extend(frame, entry.cropExtensions[frame.sourceFrame]));
      next = put(next, entry.path, changed);
    }
    // The sewer also uses the original Ai base at half scale. Keep its shared
    // profile intact so this ward-only restoration cannot change that room.
    state.originalAiProfile = window.CityWardOriginalFrames.one;
    Object.assign(window, next);
    state.status = 'ready';
  } catch (error) {
    state.status = 'error'; state.error = String(error.message || error);
    throw error;
  }
}

function encode(metadata) {
  return '/* Complete ward sprite restoration. Generated by tools/index-ward-art-restoration.cjs. */\n' +
    '(' + applyRestoration.toString() + ')(' + JSON.stringify(metadata, null, 1) + ');\n';
}

function build(config, data) {
  const entries = config.sources.flatMap(source => {
    const target = data.targets.find(target => target.id === source.id), replacement = source.replacement;
    return target.references.map(reference => ({ path: reference.path,
      originalSha256: source.originalSha256, fingerprint: fingerprint(lockedClip(reference.raw)),
      src: config.sourceDirectory + '/' + replacement.file, sourceFile: replacement.file,
      sourceSha256: replacement.sha256, cropExtensions: replacement.cropExtensions || {} }));
  });
  const metadata = { revision: config.revision, scope: config.scope, enabled: true,
    sheets: 24, authoredCells: 384, activeCells: 380, entries };
  return { metadata, output: encode(metadata) };
}

function main(argv = process.argv.slice(2)) {
  const config = json(configFile), data = baseline();
  verify(config, data);
  const result = build(config, data);
  if (argv.includes('--check')) {
    if (read(config.manifest).toString('utf8') !== result.output) throw new Error('Restoration manifest is stale.');
  } else fs.writeFileSync(path.join(root, config.manifest), result.output);
  console.log(JSON.stringify({ sheets: 24, authoredCells: 384, activeCells: 380,
    checked: argv.includes('--check'), originalSourcesUnchanged: true,
    unchangedProtectedFiles: config.protectedFiles.length, manifest: config.manifest }));
}
module.exports = { baseline, inspect, inspectionGrid, verify, build, encode, fingerprint, lockedClip, absoluteRig, main };
if (require.main === module) try { main(); } catch (error) { console.error(error.stack); process.exitCode = 1; }
