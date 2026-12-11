#!/usr/bin/env node
'use strict';

// Register and index newly drawn COMPLETE sprite frames. PNG bytes are copied
// unchanged. Decoding is used only for geometry, alpha-gutter and hash checks.
// No image encoder, resizing, repainting or body-part compositing is used.
//
// Register one sheet (four row keys, four frames per row):
// node tools/index-ward-native-motions.cjs --register /path/sheet.png \
//   --id pair-hands --kind pair --rows hand_hold,pinky,two_hand_hold,hand_warm
// Rebuild metadata: node tools/index-ward-native-motions.cjs
// Verify without writing: node tools/index-ward-native-motions.cjs --check
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
function dependency(name) {
  try { return require(name); } catch (_) {
    return require(require.resolve(name, { paths: [process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean) }));
  }
}
const { PNG } = dependency('pngjs');
const root = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'ward-native-motion-sources.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const argv = process.argv.slice(2);
const check = argv.includes('--check');
function option(name, fallback) {
  const i = argv.indexOf(name);
  if (i < 0) return fallback;
  if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('Missing value: ' + name);
  return argv[i + 1];
}
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;
const rect = (x, y, w, h) => ({ x: Math.floor(x), y: Math.floor(y), w: Math.ceil(w), h: Math.ceil(h) });

function bounds(image, region, required = true) {
  let left = region.x + region.w, top = region.y + region.h, right = -1, bottom = -1, count = 0;
  for (let y = region.y; y < region.y + region.h; y++) for (let x = region.x; x < region.x + region.w; x++) {
    if (image.data[(y * image.width + x) * 4 + 3] <= config.alphaThreshold) continue;
    left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y); count++;
  }
  if (!count) {
    if (required) throw new Error('Empty complete-frame region: ' + JSON.stringify(region));
    return null;
  }
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1, count };
}
function limit(region, left, right, top = region.y, bottom = region.y + region.h) {
  const x = Math.max(region.x, Math.floor(left)), y = Math.max(region.y, Math.floor(top));
  const x1 = Math.min(region.x + region.w, Math.ceil(right)), y1 = Math.min(region.y + region.h, Math.ceil(bottom));
  if (x1 <= x || y1 <= y) throw new Error('Invalid anatomical hint region.');
  return rect(x, y, x1 - x, y1 - y);
}
function safeCuts(image, axis) {
  const length = axis === 'x' ? image.width : image.height;
  const occupancy = new Uint32Array(length);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
    if (image.data[(y * image.width + x) * 4 + 3] > config.alphaThreshold) occupancy[axis === 'x' ? x : y]++;
  }
  const gaps = [];
  for (let i = 0; i < length;) {
    if (occupancy[i]) { i++; continue; }
    const start = i;
    while (i < length && !occupancy[i]) i++;
    if (i - start >= 3) gaps.push({ start, end: i, center: Math.round((start + i) / 2) });
  }
  const cuts = [0];
  for (let i = 1; i < 4; i++) {
    const target = length * i / 4;
    const candidates = gaps.filter(gap => Math.abs(gap.center - target) <= length / 4 * .3)
      .sort((a, b) => Math.abs(a.center - target) - Math.abs(b.center - target));
    if (!candidates.length) throw new Error('No clear ' + axis + ' gutter near quarter ' + i + '; inspect art and supply explicit safe cuts.');
    cuts.push(candidates[0].center);
  }
  cuts.push(length);
  return cuts;
}
function validateCuts(cuts, length, label) {
  if (!Array.isArray(cuts) || cuts.length !== 5 || cuts[0] !== 0 || cuts[4] !== length ||
      cuts.some((n, i) => !Number.isInteger(n) || (i > 0 && n <= cuts[i - 1]))) throw new Error('Invalid ' + label + ' grid.');
}
function cellFor(source, row, column, grid) {
  const override = source.frameHints?.[row + ':' + column]?.region;
  if (override) return { ...override };
  const xCuts = source.rows[row].xCuts || grid.xCuts;
  validateCuts(xCuts, source.width, 'row x');
  return rect(xCuts[column], grid.yCuts[row], xCuts[column + 1] - xCuts[column], grid.yCuts[row + 1] - grid.yCuts[row]);
}
function actorFoot(image, body, hint) {
  if (hint) return { x: hint.x, y: hint.y };
  const feet = bounds(image, limit(body, body.x, body.x + body.w, body.y + body.h * .87), false) || body;
  return { x: feet.x + feet.w / 2, y: feet.y + feet.h };
}
function pairFeet(image, visible) {
  const band = limit(visible, visible.x, visible.x + visible.w, visible.y + visible.h * .88);
  const occupied = new Uint32Array(band.w);
  for (let y = band.y; y < band.y + band.h; y++) for (let x = band.x; x < band.x + band.w; x++)
    if (image.data[(y * image.width + x) * 4 + 3] > config.alphaThreshold) occupied[x - band.x]++;
  const gaps = [];
  for (let x = 0; x < occupied.length;) {
    if (occupied[x]) { x++; continue; }
    const start = x;
    while (x < occupied.length && !occupied[x]) x++;
    const center = (start + x) / 2;
    if (center > band.w * .2 && center < band.w * .8) gaps.push({ start, end: x, center, width: x - start });
  }
  gaps.sort((a, b) => b.width - a.width || Math.abs(a.center - band.w / 2) - Math.abs(b.center - band.w / 2));
  const split = band.x + (gaps[0]?.center ?? band.w / 2);
  const left = bounds(image, limit(band, band.x, split), false);
  const right = bounds(image, limit(band, split, band.x + band.w), false);
  return { left: left && { x: left.x + left.w / 2, y: left.y + left.h },
    right: right && { x: right.x + right.w / 2, y: right.y + right.h } };
}
function crownTop(image, visible, foot, kind, override) {
  if (Number.isFinite(override)) return override;
  // This only narrows hit-test boxes; it never edits image pixels. Separate
  // pale/charcoal crown bands avoid counting Edwin's overlapping hair as Ai's
  // height in hugs. A reviewed absolute headTop hint can override occlusion.
  const band = limit(visible, foot.x - 45, foot.x + 46, visible.y, visible.y + visible.h * .60);
  for (let y = band.y; y < band.y + band.h; y++) {
    let count = 0;
    for (let x = band.x; x < band.x + band.w; x++) {
      const i = (y * image.width + x) * 4, d = image.data;
      if (d[i + 3] <= config.alphaThreshold) continue;
      const match = kind === 'one' ? d[i] > 140 && d[i + 1] > 125 && d[i + 2] > 125 : d[i] < 140 && d[i + 1] < 140 && d[i + 2] < 140;
      if (match) count++;
    }
    if (count >= 3) return Math.max(visible.y, y - (kind === 'one' ? 2 : 0));
  }
  return visible.y;
}
function geometry(source, image, row, column, grid) {
  const hint = source.frameHints?.[row + ':' + column] || {};
  const region = cellFor(source, row, column, grid);
  if ([region.x, region.y, region.w, region.h].some(n => !Number.isInteger(n)) || region.x < 0 || region.y < 0 ||
      region.w <= 0 || region.h <= 0 || region.x + region.w > image.width || region.y + region.h > image.height)
    throw new Error('Frame region outside source: ' + source.id + ':' + row + ':' + column);
  const visible = bounds(image, region), pad = config.cropPadding;
  // An occupied cell edge can indicate a clipped head/hand or art crossing cells.
  // It needs a reviewed region override, not automatic masking or reconstruction.
  const edgesTouched = visible.x <= region.x || visible.y <= region.y ||
    visible.x + visible.w >= region.x + region.w || visible.y + visible.h >= region.y + region.h;
  if (edgesTouched && !hint.allowBoundaryContact) throw new Error('Visible artwork touches cell edge: ' + source.id + ':' + row + ':' + column);
  const crop = rect(Math.max(region.x, visible.x - pad), Math.max(region.y, visible.y - pad), 1, 1);
  crop.w = Math.min(region.x + region.w, visible.x + visible.w + pad) - crop.x;
  crop.h = Math.min(region.y + region.h, visible.y + visible.h + pad) - crop.y;
  const localPoint = point => ({ x: Math.round(point.x - crop.x), y: Math.round(point.y - crop.y) });
  const localBox = box => ({ x: box.x - crop.x, y: box.y - crop.y, width: box.w, height: box.h });
  const frame = { sourceCell: source.id + ':' + row + ':' + column, sourceFrame: row * 4 + column,
    x: crop.x, y: crop.y, w: crop.w, h: crop.h };
  if (source.kind === 'pair') {
    const split = finite(hint.splitX, visible.x + visible.w * .5), overlap = finite(hint.overlap, visible.w * .10);
    const left = bounds(image, hint.leftRegion || limit(visible, visible.x, split + overlap));
    const right = bounds(image, hint.rightRegion || limit(visible, split - overlap, visible.x + visible.w));
    const ai = { ...(source.aiSide === 'right' ? right : left) }, eddie = { ...(source.aiSide === 'right' ? left : right) };
    const feet = pairFeet(image, visible);
    const aiFoot = source.aiSide === 'right' ? feet.right : feet.left;
    const eddieFoot = source.aiSide === 'right' ? feet.left : feet.right;
    const aiAnchor = hint.aiAnchor || aiFoot || actorFoot(image, ai);
    const eddieAnchor = hint.eddieAnchor || eddieFoot || actorFoot(image, eddie);
    ai.y = crownTop(image, visible, aiAnchor, 'one', hint.aiHeadTop);
    ai.h = Math.max(1, aiAnchor.y - ai.y);
    eddie.y = crownTop(image, visible, eddieAnchor, 'eddie', hint.eddieHeadTop);
    eddie.h = Math.max(1, eddieAnchor.y - eddie.y);
    const anchor = hint.anchor || { x: (aiAnchor.x + eddieAnchor.x) / 2, y: Math.max(aiAnchor.y, eddieAnchor.y) };
    Object.assign(frame, { anchorX: Math.round(anchor.x - crop.x), anchorY: Math.round(anchor.y - crop.y),
      ai: localBox(ai), eddie: localBox(eddie), aiAnchor: localPoint(aiAnchor), eddieAnchor: localPoint(eddieAnchor),
      hands: localPoint(hint.hands || { x: split, y: visible.y + visible.h * .60 }),
      hug: localPoint(hint.hug || { x: eddie.x + eddie.w / 2, y: eddie.y + eddie.h * .58 }) });
  } else {
    const coreX = finite(hint.centerX, visible.x + visible.w * .5);
    const body = bounds(image, hint.bodyRegion || visible);
    const anchor = hint.anchor || actorFoot(image, body);
    Object.assign(frame, { anchorX: Math.round(anchor.x - crop.x), anchorY: Math.round(anchor.y - crop.y),
      body: localBox(body), head: localPoint(hint.head || { x: coreX, y: body.y + body.h * .25 }),
      hands: localPoint(hint.hands || { x: coreX + body.w * .06, y: body.y + body.h * .57 }) });
  }
  if (frame.anchorX < 0 || frame.anchorX > crop.w || frame.anchorY < 0 || frame.anchorY > crop.h)
    throw new Error('Anatomical anchor outside frame: ' + frame.sourceCell);
  return { frame, visible };
}
function phaseMap(type) {
  const gentle = new Set(['hug','side_hug','back_hug','shoulder_lean','hand_hold','pinky','two_hand_hold','hand_warm',
    'thumb_rub','palm_trace','high_five','arm_link','head_pat','hair_tuck','hair_brush','cheek_touch','coat_tug','sleeve_tug','button_fix','shoulder_pat']);
  return { reach: 0, touch: [0, 1], hold: 2, squeeze: [1, 2], sway: [1, 2], release: gentle.has(type) ? [2, 1, 0, 3] : [2, 3],
    prepare: 0, support: 1, tourniquet: 1, clean: 1, insert: 1, draw: 2, withdraw: 2, press: 2, wrap: 3 };
}
function encode(variable, value) {
  return '/* Complete new drawings based on the user-supplied ward sprite originals.\n' +
    '   Generated geometry only by tools/index-ward-native-motions.cjs. PNG bytes remain unchanged. */\n' +
    '(function(){\n\'use strict\';\nwindow.' + variable + '=' + JSON.stringify(value, null, 1) + ';\n})();\n';
}
function writeOrCheck(file, content) {
  const absolute = path.join(root, file);
  if (check) {
    if (fs.readFileSync(absolute, 'utf8') !== content) throw new Error('Stale metadata: ' + file);
  } else fs.writeFileSync(absolute, content);
}
function auditHeight(source, image, sourceScale) {
  const audit = source.heightAudit;
  if (!audit) return null;
  const measured = audit.reviewedNeutralRawHeights;
  if (!Array.isArray(measured) || !measured.length) throw new Error('Height audit has no reviewed neutral frames: ' + source.id);
  const kinds = source.kind === 'pair' ? ['one', 'eddie'] : [source.kind];
  const result = {};
  let numerator = 0, denominator = 0;
  for (const item of measured) for (const kind of kinds) {
    if (!Number.isFinite(item[kind]) || item[kind] <= 0) throw new Error('Invalid reviewed height: ' + source.id + ':' + item.cell);
    const region = item.regions?.[kind];
    if (region && ([region.x, region.y, region.w, region.h].some(n => !Number.isInteger(n)) || region.x < 0 || region.y < 0 ||
        region.w <= 0 || region.h <= 0 || region.x + region.w > image.width || region.y + region.h > image.height))
      throw new Error('Reviewed measurement region is outside source: ' + source.id + ':' + item.cell);
    if (region && bounds(image, region).h !== item[kind]) throw new Error('Reviewed source height no longer matches pixels: ' + source.id + ':' + item.cell + ':' + kind);
    const target = audit.displayTarget?.[kind];
    if (!Number.isFinite(target) || target <= 0) throw new Error('Height audit target missing: ' + source.id);
    numerator += item[kind] * target;
    denominator += item[kind] ** 2;
  }
  if (audit.calibration === 'least-squares-reviewed-standing' && Math.abs(sourceScale - numerator / denominator) > 1e-10)
    throw new Error('Sheet scale differs from reviewed neutral least-squares calibration: ' + source.id);
  for (const kind of kinds) {
    const values = measured.map(item => item[kind] * sourceScale), target = audit.displayTarget[kind];
    const range = { min: Math.min(...values), max: Math.max(...values),
      maxAbsError: Math.max(...values.map(value => Math.abs(value - target))) };
    const documented = audit.standingRange?.[kind];
    if (!documented || Object.keys(range).some(key => Math.abs(range[key] - documented[key]) > 1e-6))
      throw new Error('Height audit range is stale: ' + source.id + ':' + kind);
    if (range.maxAbsError > finite(audit.acceptedDisplayError, 3) + 1e-6)
      throw new Error('Reviewed standing height exceeds recorded approval tolerance: ' + source.id + ':' + kind);
    result[kind] = range;
  }
  return { status: audit.status, calibration: audit.calibration, standingRange: result };
}
function register() {
  const incoming = option('--register', null);
  if (!incoming) return;
  if (check) throw new Error('--register cannot be combined with --check.');
  const id = option('--id', ''), kind = option('--kind', ''), names = option('--rows', '').split(',').map(name => name.trim());
  if (!/^[a-z0-9][a-z0-9-]+$/.test(id) || !['pair', 'one', 'eddie'].includes(kind) || names.length !== 4 ||
      names.some(name => !/^[a-z][a-z0-9_]+$/.test(name) || name === 'ed_tidy_bed')) throw new Error('Provide a valid id, kind and four unique row action keys; ed_tidy_bed is excluded.');
  if (new Set(names).size !== 4) throw new Error('Different rows must depict different motions.');
  const replaceId = option('--replace', null);
  const previous = replaceId && config.sources.find(source => source.id === replaceId);
  if (replaceId && !previous) throw new Error('Cannot replace an unregistered source: ' + replaceId);
  if (config.sources.some(source => source.id === id && source !== previous)) throw new Error('Registered source ID already exists: ' + id);
  const bytes = fs.readFileSync(path.resolve(incoming)), sha256 = hash(bytes), image = PNG.sync.read(bytes);
  const file = id + '-' + sha256.slice(0, 12) + '.png';
  const source = { id, kind, file, sha256, bytes: bytes.length, width: image.width, height: image.height,
    origin: 'generated-continuation-of-user-originals', rows: names.map(key => {
      const prior = previous?.rows.find(row => row.key === key) || {}, row = { key };
      for (const property of ['ownedEffects', 'phaseMap', 'fps', 'loop'])
        if (prior[property] !== undefined) row[property] = prior[property];
      return row;
    }), referenceFrame: '0:0' };
  if (kind === 'pair') {
    source.aiSide = option('--ai-side', 'right');
    if (!['left','right'].includes(source.aiSide)) throw new Error('--ai-side must be left or right.');
  }
  const referenceHeight = Number(option('--reference-height', NaN));
  if (Number.isFinite(referenceHeight) && referenceHeight > 0) source.referenceHeight = referenceHeight;
  const sourceScale = Number(option('--source-scale', NaN));
  if (Number.isFinite(sourceScale) && sourceScale > 0) source.sourceScale = sourceScale;
  const xCuts = safeCuts(image, 'x'), yCuts = safeCuts(image, 'y');
  source.grid = { xCuts, yCuts };
  // Validate all cells before accepting a new immutable asset.
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) geometry(source, image, row, col, source.grid);
  const destination = path.join(root, config.sourceDirectory, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (fs.existsSync(destination)) throw new Error('Immutable destination already exists: ' + file);
  fs.copyFileSync(path.resolve(incoming), destination);
  if (hash(fs.readFileSync(destination)) !== sha256) throw new Error('Immutable copy verification failed.');
  if (previous) config.sources[config.sources.indexOf(previous)] = source;
  else config.sources.push(source);
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  if (previous && previous.file !== file) {
    const replacedFile = path.join(root, config.sourceDirectory, previous.file);
    if (fs.existsSync(replacedFile) && hash(fs.readFileSync(replacedFile)) === previous.sha256) fs.unlinkSync(replacedFile);
  }
}
function main() {
  register();
  for (const reference of config.appearanceReferences) {
    if (hash(fs.readFileSync(path.join(root, reference.file))) !== reference.sha256) throw new Error('Authoritative appearance reference changed: ' + reference.file);
  }
  const pair = { sourceRevision: config.sourceRevision, types: {} };
  const solo = { sourceRevision: config.sourceRevision, one: { clips: {} }, eddie: { clips: {} } };
  const reports = [], allCells = new Set(), sourceHashes = new Set();
  for (const source of config.sources) {
    const bytes = fs.readFileSync(path.join(root, config.sourceDirectory, source.file));
    if (bytes.length !== source.bytes || hash(bytes) !== source.sha256) throw new Error('Immutable source bytes changed: ' + source.file);
    if (sourceHashes.has(source.sha256)) throw new Error('The same drawing cannot be registered as a separate sheet: ' + source.file);
    sourceHashes.add(source.sha256);
    const image = PNG.sync.read(bytes);
    if (image.width !== source.width || image.height !== source.height || source.rows.length !== 4) throw new Error('Source shape changed: ' + source.file);
    const grid = source.grid || { xCuts: safeCuts(image, 'x'), yCuts: safeCuts(image, 'y') };
    validateCuts(grid.xCuts, image.width, 'x'); validateCuts(grid.yCuts, image.height, 'y');
    const cells = source.rows.map((_, row) => [0, 1, 2, 3].map(col => geometry(source, image, row, col, grid)));
    const [referenceRow, referenceColumn] = (source.referenceFrame || '0:0').split(':').map(Number);
    const referenceHeight = finite(source.referenceHeight, cells[referenceRow]?.[referenceColumn]?.visible.h);
    if (!(referenceHeight > 0)) throw new Error('Missing standing scale reference: ' + source.file);
    const targetHeight = finite(source.targetHeight, source.kind === 'one' ? finite(config.displayTargets?.one,231) : finite(config.displayTargets?.eddie,254));
    const sourceScale = finite(source.sourceScale, targetHeight / referenceHeight);
    if (!(sourceScale > .05 && sourceScale <= 8)) throw new Error('Invalid physical scale: ' + source.file);
    const heightAudit = auditHeight(source, image, sourceScale);
    source.rows.forEach((row, index) => {
      if (!row.key || row.key === 'ed_tidy_bed') throw new Error('Forbidden or missing action key in ' + source.id);
      const target = source.kind === 'pair' ? pair.types : solo[source.kind].clips;
      if (target[row.key]) throw new Error('Action must have one authoritative sheet: ' + row.key);
      const frames = cells[index].map(cell => cell.frame);
      for (const frame of frames) {
        if (allCells.has(frame.sourceCell)) throw new Error('Duplicated source cell: ' + frame.sourceCell);
        allCells.add(frame.sourceCell);
        if (frame.w * sourceScale > 792 || frame.h * sourceScale > 452) throw new Error('Complete frame cannot fit scene without distortion: ' + frame.sourceCell);
      }
      target[row.key] = { src: config.sourceDirectory + '/' + source.file, sourceFile: source.file, sourceSha256: source.sha256,
        sourceScale, scale: sourceScale, pixelGrid: 1, sourceReferenceHeight: referenceHeight, referenceHeight, targetHeight,
        fps: finite(row.fps, 3.5), loop: row.loop !== false, mirrorWithFacing: false, frames };
      if (Array.isArray(row.ownedEffects)) target[row.key].ownedEffects = row.ownedEffects;
      if (source.kind === 'pair') Object.assign(target[row.key], { aiSide: source.aiSide || 'right', phaseMap: row.phaseMap || phaseMap(row.key) });
    });
    reports.push({ id: source.id, kind: source.kind, rows: source.rows.map(row => row.key), frames: 16, referenceHeight, sourceScale, sha256: source.sha256, heightAudit });
  }
  const shape = { sources: reports.length, pairSources: config.sources.filter(source => source.kind === 'pair').length,
    soloSources: config.sources.filter(source => source.kind !== 'pair').length, pairTypes: Object.keys(pair.types).length,
    soloTypes: Object.keys(solo.one.clips).length + Object.keys(solo.eddie.clips).length, frames: allCells.size };
  if (config.expectedShape?.complete) {
    for (const key of Object.keys(shape)) if (shape[key] !== config.expectedShape[key])
      throw new Error('Final native motion inventory differs from expected ' + key + ': ' + shape[key]);
    if (reports.some(report => report.heightAudit?.status !== 'approved'))
      throw new Error('Final native inventory contains an unreviewed height calibration.');
    const expectedFiles = new Set(config.sources.map(source => source.file));
    const extraFiles = fs.readdirSync(path.join(root, config.sourceDirectory)).filter(file => file.endsWith('.png') && !expectedFiles.has(file));
    if (extraFiles.length) throw new Error('Unregistered draft PNGs remain in final source directory: ' + extraFiles.join(', '));
  }
  writeOrCheck(config.pairManifest, encode('CityWardNativePairFrames', pair));
  writeOrCheck(config.soloManifest, encode('CityWardNativeSoloFrames', solo));
  process.stdout.write(JSON.stringify({ checked: check, ...shape,
    immutableBytesVerified: true, metadataOnly: true, reports }, null, 2) + '\n');
}
try { main(); } catch (error) { process.stderr.write(error.stack + '\n'); process.exitCode = 1; }
