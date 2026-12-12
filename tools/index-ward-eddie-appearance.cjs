#!/usr/bin/env node
'use strict';

// Register full-sheet Eddie appearance edits without reindexing any motion.
// PNGs are immutable copies. Existing source files and manifests remain intact.
// node tools/index-ward-eddie-appearance.cjs --init
// node tools/index-ward-eddie-appearance.cjs --inspect edited.png --target source-id
// node tools/index-ward-eddie-appearance.cjs --register edited.png --target source-id --review-file review.json
// node tools/index-ward-eddie-appearance.cjs --seal
// node tools/index-ward-eddie-appearance.cjs --check
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
function dependency(name) {
  try { return require(name); } catch (_) {
    return require(require.resolve(name, { paths: [process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean) }));
  }
}
const { PNG } = dependency('pngjs');
const root = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'ward-eddie-appearance-sources.json');
const manifestFiles = [
  'assets/companion-ward-original-frames.js',
  'assets/companion-ward-native-solo-frames.js',
  'assets/companion-ward-native-pair-frames.js'
];
const originalConfigPath = 'tools/ward-original-sources.json';
const nativeConfigPath = 'tools/ward-native-motion-sources.json';
const sourceDirectory = 'assets/companions/ward-eddie-appearance/source';
const manifestPath = 'assets/companion-ward-eddie-appearance.js';
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const readJSON = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const clone = value => JSON.parse(JSON.stringify(value));
function fingerprint(value) {
  const text = JSON.stringify(value); let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0');
}
function lockedClip(value) {
  const result = { ...value }; delete result.src; delete result.sourceFile; delete result.sourceSha256;
  return result;
}
function fileRecord(file) {
  const bytes = fs.readFileSync(path.join(root, file));
  return { path: file, bytes: bytes.length, sha256: sha(bytes) };
}
function filesBelow(directory) {
  if (!fs.existsSync(path.join(root, directory))) return [];
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap(entry => {
    const file = directory + '/' + entry.name;
    return entry.isDirectory() ? filesBelow(file) : [file];
  });
}
function baseline() {
  const original = readJSON(path.join(root, originalConfigPath));
  const native = readJSON(path.join(root, nativeConfigPath));
  const context = { window: {} };
  for (const file of manifestFiles) vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
  const targets = [
    ...original.sources.filter(source => source.status === 'active' && source.character === 'eddie')
      .map(source => ({ source, family: 'original', directory: original.sourceDirectory })),
    ...native.sources.filter(source => source.kind === 'pair' || source.kind === 'eddie')
      .map(source => ({ source, family: source.kind === 'pair' ? 'pair' : 'solo', directory: native.sourceDirectory }))
  ].map(({ source, family, directory }) => ({
    id: source.id, family, source, originalPath: directory + '/' + source.file,
    originalSha256: source.sha256, width: source.width, height: source.height, references: []
  }));
  function add(reference, clip) {
    const target = targets.find(value => value.originalSha256 === clip.sourceSha256);
    if (!target) throw new Error('Eddie clip is not in the approved baseline: ' + reference.join('.'));
    target.references.push({ path: reference, clip });
  }
  const eddie = context.window.CityWardOriginalFrames.eddie;
  add(['CityWardOriginalFrames', 'eddie', 'base'], eddie.base);
  for (const group of ['clips', 'transitions']) for (const [key, clip] of Object.entries(eddie[group]))
    add(['CityWardOriginalFrames', 'eddie', group, key], clip);
  for (const [key, clip] of Object.entries(context.window.CityWardNativeSoloFrames.eddie.clips))
    add(['CityWardNativeSoloFrames', 'eddie', 'clips', key], clip);
  for (const [key, clip] of Object.entries(context.window.CityWardNativePairFrames.types))
    add(['CityWardNativePairFrames', 'types', key], clip);
  for (const target of targets) {
    const scales = [...new Set(target.references.map(value => value.clip.sourceScale))];
    if (scales.length !== 1) throw new Error('A baseline source must have exactly one fixed scale: ' + target.id);
    target.sourceScale = scales[0];
    target.cells = [...new Map(target.references.flatMap(({ clip }) => clip.frames.map(frame => [frame.sourceFrame, frame]))).values()]
      .sort((a, b) => a.sourceFrame - b.sourceFrame);
    if (target.cells.length !== 16 || target.cells.some((frame, i) => frame.sourceFrame !== i))
      throw new Error('An Eddie source must preserve all sixteen authored cells: ' + target.id);
    target.geometrySha256 = sha(JSON.stringify(target.references.map(value => ({ path: value.path, clip: lockedClip(value.clip) }))));
    target.grid = familyGrid(target, original);
  }
  if (targets.length !== 17) throw new Error('The established Eddie appearance scope is 17 source PNGs.');
  return { targets, original, native, context };
}
function familyGrid(target, original) {
  const source = target.source;
  const xCuts = target.family === 'original' ? original.gridEdges : source.grid.xCuts;
  const yCuts = target.family === 'original' ? original.gridEdges : source.grid.yCuts;
  return target.cells.map(frame => {
    const row = Math.floor(frame.sourceFrame / 4), column = frame.sourceFrame % 4;
    const override = source.cellOverrides?.[row + ':' + column] || source.frameHints?.[row + ':' + column]?.region;
    const cuts = source.rows[row]?.xCuts || xCuts;
    return override || { x: cuts[column], y: yCuts[row], w: cuts[column + 1] - cuts[column], h: yCuts[row + 1] - yCuts[row] };
  });
}
function initialize(data) {
  if (fs.existsSync(configPath)) throw new Error('Appearance baseline already exists; it must not be silently reset.');
  const pngFiles = filesBelow('assets/companions').filter(file => file.endsWith('.png') && !file.startsWith(sourceDirectory + '/'));
  const dataFiles = [originalConfigPath, nativeConfigPath, ...manifestFiles,
    ...fs.readdirSync(path.join(root, 'assets')).filter(file => /companion-.*frames\.js$/.test(file)).map(file => 'assets/' + file),
    ...fs.readdirSync(path.join(root, 'tools')).filter(file => /^omega-.*sources\.json$/.test(file)).map(file => 'tools/' + file)];
  const config = {
    schemaVersion: 1, revision: 'ward-eddie-appearance-2026-12-12',
    description: 'Black hair, subtle under-eye shadows and cutout-residue cleanup only. Existing whole drawings, motion keys, scale and absolute anatomical anchors are retained.',
    sourceDirectory, manifest: manifestPath,
    expected: { complete: false, sources: 17, cells: 272, activeRuntimeCells: 268, originalSources: 5, pairSources: 10, soloSources: 2 },
    protectedFiles: [...new Set([...pngFiles, ...dataFiles])].sort().map(fileRecord),
    sources: data.targets.map(target => ({ id: target.id, family: target.family, originalPath: target.originalPath,
      originalSha256: target.originalSha256, width: target.width, height: target.height, sourceScale: target.sourceScale,
      geometrySha256: target.geometrySha256, frameCount: 16, replacement: null }))
  };
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  return config;
}
function verifyBaseline(config, data) {
  for (const file of config.protectedFiles) {
    const actual = fileRecord(file.path);
    if (actual.bytes !== file.bytes || actual.sha256 !== file.sha256) throw new Error('Protected baseline changed: ' + file.path);
  }
  if (config.sources.length !== 17) throw new Error('Appearance scope must contain exactly 17 original source records.');
  for (const source of config.sources) {
    const target = data.targets.find(value => value.id === source.id);
    if (!target || ['family', 'originalPath', 'originalSha256', 'width', 'height', 'sourceScale', 'geometrySha256']
      .some(key => source[key] !== target[key])) throw new Error('Appearance registration no longer matches its immutable baseline: ' + source.id);
  }
}
function rectValid(rect, width, height) {
  return rect && ['x', 'y', 'w', 'h'].every(key => Number.isInteger(rect[key])) && rect.x >= 0 && rect.y >= 0 &&
    rect.w > 0 && rect.h > 0 && rect.x + rect.w <= width && rect.y + rect.h <= height;
}
function extendFrame(frame, extension, width, height) {
  if (!extension) return clone(frame);
  if (Object.keys(extension).some(key => !['x', 'y', 'w', 'h'].includes(key)) ||
      !rectValid(extension, width, height) || extension.x > frame.x || extension.y > frame.y ||
      extension.x + extension.w < frame.x + frame.w || extension.y + extension.h < frame.y + frame.h)
    throw new Error('A reviewed crop extension must contain the complete previous rectangle: ' + frame.sourceCell);
  const dx = frame.x - extension.x, dy = frame.y - extension.y;
  if (Math.max(dx, dy, extension.x + extension.w - frame.x - frame.w, extension.y + extension.h - frame.y - frame.h) > 8)
    throw new Error('A crop extension exceeds the reviewed eight-source-pixel allowance: ' + frame.sourceCell);
  const result = { ...clone(frame), ...extension, anchorX: frame.anchorX + dx, anchorY: frame.anchorY + dy };
  for (const key of ['body', 'head', 'hands', 'ai', 'eddie', 'aiAnchor', 'eddieAnchor', 'hug'])
    if (frame[key]) result[key] = { ...frame[key], x: frame[key].x + dx, y: frame[key].y + dy };
  return result;
}
function absoluteRig(frame) {
  const result = { sourceFrame: frame.sourceFrame, sourceCell: frame.sourceCell,
    anchor: { x: frame.x + frame.anchorX, y: frame.y + frame.anchorY } };
  for (const key of ['body', 'head', 'hands', 'ai', 'eddie', 'aiAnchor', 'eddieAnchor', 'hug'])
    if (frame[key]) result[key] = { ...frame[key], x: frame.x + frame[key].x, y: frame.y + frame[key].y };
  return result;
}
function bounds(image, region, assignedNeighbors = []) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1, count = 0;
  for (let y = region.y; y < region.y + region.h; y++) for (let x = region.x; x < region.x + region.w; x++) {
    if (assignedNeighbors.some(rect => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h)) continue;
    if (image.data[(y * image.width + x) * 4 + 3] <= 128) continue;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); count++;
  }
  return count ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, pixels: count } : null;
}
function union(a, b) {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}
function outside(image, region, crop, assignedNeighbors = []) {
  let highAlpha = 0, lowAlpha = 0, assignedToReviewedNeighbor = 0;
  for (let y = region.y; y < region.y + region.h; y++) for (let x = region.x; x < region.x + region.w; x++) {
    if (x >= crop.x && x < crop.x + crop.w && y >= crop.y && y < crop.y + crop.h) continue;
    const alpha = image.data[(y * image.width + x) * 4 + 3];
    if (assignedNeighbors.some(rect => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h)) {
      if (alpha > 128) assignedToReviewedNeighbor++;
      continue;
    }
    if (alpha > 128) highAlpha++; else if (alpha > 0) lowAlpha++;
  }
  return { highAlpha, lowAlpha, assignedToReviewedNeighbor };
}
function alphaSummary(image) {
  const result = { transparent: 0, alpha1to3: 0, alpha4to16: 0, alpha17to128: 0, alpha129to254: 0, opaque: 0 };
  for (let i = 3; i < image.data.length; i += 4) {
    const a = image.data[i];
    result[a === 0 ? 'transparent' : a <= 3 ? 'alpha1to3' : a <= 16 ? 'alpha4to16' : a <= 128 ? 'alpha17to128' : a < 255 ? 'alpha129to254' : 'opaque']++;
  }
  return result;
}
function bandMeasurement(image, frame) {
  const point = frame.eddieAnchor || { x: frame.anchorX, y: frame.anchorY };
  const ax = frame.x + point.x, ay = frame.y + point.y;
  const x = Math.max(frame.x, Math.floor(ax - 46)), y = Math.max(frame.y, Math.floor(ay - 18));
  const band = { x, y, w: Math.min(frame.x + frame.w, Math.ceil(ax + 47)) - x,
    h: Math.min(frame.y + frame.h, Math.ceil(ay + 13)) - y };
  const measured = bounds(image, band);
  return measured && { centerX: measured.x + measured.w / 2, bottomY: measured.y + measured.h, band };
}
function inspect(target, incoming, cropExtensions = {}) {
  const bytes = fs.readFileSync(path.resolve(incoming)), edited = PNG.sync.read(bytes);
  const original = PNG.sync.read(fs.readFileSync(path.join(root, target.originalPath)));
  if (edited.width !== target.width || edited.height !== target.height)
    throw new Error('Appearance edits must retain the exact original canvas dimensions: ' + target.id);
  const keys = Object.keys(cropExtensions);
  if (keys.some(key => !target.cells.some(frame => String(frame.sourceFrame) === key))) throw new Error('Unknown reviewed crop extension.');
  const frames = target.cells.map(frame => extendFrame(frame, cropExtensions[frame.sourceFrame], target.width, target.height));
  const cells = frames.map((frame, index) => {
    const before = target.cells[index], region = union(target.grid[index], frame);
    const assignedNeighbors = frames.filter(other => other !== frame && cropExtensions[other.sourceFrame]);
    const oldBounds = bounds(original, region, assignedNeighbors), newBounds = bounds(edited, region, assignedNeighbors);
    const clipped = outside(edited, region, frame, assignedNeighbors);
    const a = bandMeasurement(original, before), b = bandMeasurement(edited, frame);
    if (JSON.stringify(absoluteRig(before)) !== JSON.stringify(absoluteRig(frame))) throw new Error('A crop extension moved an anatomical anchor.');
    let neighboringOpaquePixels = 0;
    if (cropExtensions[frame.sourceFrame]) for (const other of frames) if (other !== frame) {
      const x = Math.max(frame.x, other.x), y = Math.max(frame.y, other.y);
      const w = Math.min(frame.x + frame.w, other.x + other.w) - x, h = Math.min(frame.y + frame.h, other.y + other.h) - y;
      if (w > 0 && h > 0) neighboringOpaquePixels += bounds(edited, { x, y, w, h })?.pixels || 0;
    }
    return { sourceFrame: frame.sourceFrame, sourceCell: frame.sourceCell,
      oldBounds, newBounds, clipped, neighboringOpaquePixels,
      footBandDelta: a && b ? { x: b.centerX - a.centerX, y: b.bottomY - a.bottomY } : null,
      cropExtended: !!cropExtensions[frame.sourceFrame], absoluteAnatomyUnchanged: true };
  });
  const alpha = alphaSummary(edited);
  return { id: target.id, incomingSha256: sha(bytes), bytes: bytes.length, width: edited.width, height: edited.height,
    originalSha256: target.originalSha256, sourceScale: target.sourceScale, geometrySha256: target.geometrySha256,
    analysisThreshold: 'alpha > 128; no pixels are modified or alpha-thresholded in the source PNG',
    completeFrames: cells.every(cell => cell.newBounds && cell.clipped.highAlpha === 0 && cell.neighboringOpaquePixels === 0),
    genuineTransparency: alpha.transparent > 0,
    maxFootBandShift: { x: Math.max(...cells.map(cell => Math.abs(cell.footBandDelta?.x || 0))),
      y: Math.max(...cells.map(cell => Math.abs(cell.footBandDelta?.y || 0))) },
    alpha, cells };
}
function verifyReview(review, audit, target) {
  if (!review || review.approvedBy !== '/root' || review.sourceId !== target.id || review.sha256 !== audit.incomingSha256 ||
      !review.note || review.appearanceApproved !== true || review.geometryApproved !== true || review.alphaApproved !== true ||
      (target.family === 'pair' && review.aiPreservationReviewed !== true))
    throw new Error('The exact edited PNG needs parent approval for appearance, geometry, alpha and paired Ai preservation: ' + target.id);
  if (!audit.genuineTransparency || !audit.completeFrames) throw new Error('A full frame is empty, clipped, mixed with its neighbor or lacks transparency: ' + target.id);
}
function outputManifest(config, data) {
  const entries = [];
  for (const source of config.sources) if (source.replacement) {
    const target = data.targets.find(value => value.id === source.id), replacement = source.replacement;
    if (JSON.stringify(replacement.cropExtensions || {}) !== JSON.stringify(replacement.review?.cropExtensions || {}))
      throw new Error('Crop geometry differs from the exact reviewed extension: ' + source.id);
    const record = fileRecord(config.sourceDirectory + '/' + replacement.file);
    if (record.bytes !== replacement.bytes || record.sha256 !== replacement.sha256) throw new Error('Edited immutable PNG changed: ' + replacement.file);
    const audit = inspect(target, path.join(root, record.path), replacement.cropExtensions);
    verifyReview(replacement.review, audit, target);
    if (sha(JSON.stringify(audit)) !== replacement.auditSha256) throw new Error('Stored appearance geometry audit is stale: ' + source.id);
    for (const reference of target.references) entries.push({ path: reference.path,
      originalSha256: source.originalSha256, originalFile: target.source.file,
      lockedFingerprint: fingerprint(lockedClip(reference.clip)),
      src: record.path, sourceFile: replacement.file, sourceSha256: replacement.sha256,
      cropExtensions: replacement.cropExtensions || {} });
  }
  const count = config.sources.filter(source => source.replacement).length;
  if (config.expected.complete && count !== config.expected.sources) throw new Error('Final Eddie appearance inventory is incomplete.');
  const metadata = { revision: config.revision, complete: config.expected.complete, sourceCount: count, expectedSourceCount: 17,
    authoredCellCount: count * 16, expectedAuthoredCellCount: 272, geometryPolicy: 'frozen scale and absolute anatomy; approved crop extensions only',
    sources: config.sources.filter(source => source.replacement).map(source => ({ id: source.id, family: source.family,
      originalPath: source.originalPath, originalSha256: source.originalSha256, originalGeometrySha256: source.geometrySha256,
      src: config.sourceDirectory + '/' + source.replacement.file, sha256: source.replacement.sha256,
      sourceScale: source.sourceScale, cropExtensions: source.replacement.cropExtensions || {} })), entries };
  return encodeAppearance(metadata);
}
function encodeAppearance(metadata) {
  return '/* Full-sheet Eddie appearance edits. Original files, frames and scales are preserved.\n' +
    '   Generated by tools/index-ward-eddie-appearance.cjs; do not edit by hand. */\n' +
    '(function(){\n\'use strict\';\nconst appearance=' + JSON.stringify(metadata, null, 1) + ';\n' +
    fingerprint.toString() + '\n' + lockedClip.toString() + '\n' +
    'function extend(frame,rect){if(!rect)return frame;const dx=frame.x-rect.x,dy=frame.y-rect.y;const result={...frame,...rect,anchorX:frame.anchorX+dx,anchorY:frame.anchorY+dy};for(const key of [\'body\',\'head\',\'hands\',\'ai\',\'eddie\',\'aiAnchor\',\'eddieAnchor\',\'hug\'])if(frame[key])result[key]={...frame[key],x:frame[key].x+dx,y:frame[key].y+dy};return result;}\n' +
    'try{\nconst original=window.CityWardOriginalFrames,solo=window.CityWardNativeSoloFrames,pair=window.CityWardNativePairFrames;\n' +
    'if(!original?.eddie||!solo?.eddie||!pair?.types)throw new Error(\'Eddie appearance sources must load after the three canonical ward manifests.\');\n' +
    'const next={CityWardOriginalFrames:{...original,eddie:{...original.eddie,clips:{...original.eddie.clips},transitions:{...original.eddie.transitions}}},CityWardNativeSoloFrames:{...solo,eddie:{...solo.eddie,clips:{...solo.eddie.clips}}},CityWardNativePairFrames:{...pair,types:{...pair.types}}};\n' +
    'for(const entry of appearance.entries){let container=next;for(const key of entry.path.slice(0,-1))container=container[key];const key=entry.path.at(-1),raw=container?.[key];if(!raw||raw.sourceSha256!==entry.originalSha256||fingerprint(lockedClip(raw))!==entry.lockedFingerprint)throw new Error(\'Eddie appearance baseline mismatch: \'+entry.path.join(\'.\'));const updated={...raw,src:entry.src,sourceFile:entry.sourceFile,sourceSha256:entry.sourceSha256};if(Object.keys(entry.cropExtensions).length)updated.frames=raw.frames.map(frame=>extend(frame,entry.cropExtensions[frame.sourceFrame]));container[key]=updated;}\n' +
    'Object.assign(window,next);window.CityWardEddieAppearance={...appearance,status:appearance.complete?\'ready\':\'preview\'};\n' +
    '}catch(error){window.CityWardEddieAppearance={...appearance,status:\'error\',error:String(error.message||error)};if(window.CityWardOriginalFrames)window.CityWardOriginalFrames={...window.CityWardOriginalFrames,eddie:{base:null,clips:{},transitions:{}}};if(window.CityWardNativePairFrames)window.CityWardNativePairFrames={...window.CityWardNativePairFrames,types:{}};throw error;}\n})();\n';
}
function main(argv = process.argv.slice(2)) {
  const option = (name, fallback = null) => {
    const index = argv.indexOf(name); if (index < 0) return fallback;
    if (!argv[index + 1] || argv[index + 1].startsWith('--')) throw new Error('Missing value: ' + name);
    return argv[index + 1];
  };
  const check = argv.includes('--check'), data = baseline();
  if (check && ['--init', '--register', '--seal'].some(flag => argv.includes(flag))) throw new Error('--check cannot perform mutations.');
  const config = argv.includes('--init') ? initialize(data) : readJSON(configPath);
  verifyBaseline(config, data);
  const incoming = option('--inspect') || option('--register');
  if (incoming) {
    const source = config.sources.find(value => value.id === option('--target'));
    if (!source) throw new Error('Choose an existing Eddie source with --target.');
    const target = data.targets.find(value => value.id === source.id);
    const review = option('--review-file') ? readJSON(path.resolve(option('--review-file'))) : null;
    const cropExtensions = review?.cropExtensions || {};
    const audit = inspect(target, incoming, cropExtensions);
    if (argv.includes('--inspect')) { process.stdout.write(JSON.stringify(audit, null, 2) + '\n'); return; }
    if (source.replacement) throw new Error('This source already has an immutable approved appearance variant: ' + source.id);
    if (config.expected.complete) throw new Error('A sealed appearance revision cannot accept more PNGs.');
    verifyReview(review, audit, target);
    const file = source.id + '-' + audit.incomingSha256.slice(0, 12) + '.png';
    const destination = path.join(root, config.sourceDirectory, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    if (fs.existsSync(destination)) throw new Error('Immutable destination already exists: ' + file);
    fs.copyFileSync(path.resolve(incoming), destination);
    if (sha(fs.readFileSync(destination)) !== audit.incomingSha256) throw new Error('Immutable copy failed.');
    source.replacement = { file, sha256: audit.incomingSha256, bytes: audit.bytes, width: audit.width, height: audit.height,
      cropExtensions, review, auditSha256: sha(JSON.stringify(audit)), audit };
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  }
  if (argv.includes('--seal')) {
    if (config.sources.filter(source => source.replacement).length !== config.expected.sources) throw new Error('All 17 sources need explicit approval before sealing.');
    config.expected.complete = true;
  }
  const active = config.sources.filter(source => source.replacement);
  const expectedFiles = new Set(active.map(source => source.replacement.file));
  const unexpected = filesBelow(config.sourceDirectory).filter(file => file.endsWith('.png') && !expectedFiles.has(path.basename(file)));
  if (unexpected.length) throw new Error('Unregistered appearance PNGs: ' + unexpected.join(', '));
  const output = outputManifest(config, data), manifest = path.join(root, config.manifest);
  if (check) {
    if (fs.readFileSync(manifest, 'utf8') !== output) throw new Error('Appearance loader is stale.');
  } else {
    fs.writeFileSync(manifest, output);
    if (argv.includes('--seal')) fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  }
  process.stdout.write(JSON.stringify({ checked: check, sealed: config.expected.complete, sources: active.length, expectedSources: 17,
    cells: active.length * 16, expectedCells: 272, protectedFiles: config.protectedFiles.length,
    originalBytesUnchanged: true, metadataGeometryFrozen: true, manifest: config.manifest }, null, 2) + '\n');
}
module.exports = { baseline, inspect, extendFrame, absoluteRig, lockedClip, fingerprint, outputManifest, encodeAppearance, verifyReview, main };
if (require.main === module) try { main(); } catch (error) { process.stderr.write(error.stack + '\n'); process.exitCode = 1; }
