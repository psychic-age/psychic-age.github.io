#!/usr/bin/env node
'use strict';
// Measure intact Ai drawings. No pixel encoding, resizing, repainting or assembly.
// The pair indexer embeds buildReplacements().types in its existing manifest.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { geometry: g } = require('./index-omega-native-motions.cjs');
function dependency(name) {
  try { return require(name); } catch (_) {
    return require(require.resolve(name, { paths: [process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean) }));
  }
}
const { PNG } = dependency('pngjs');
const root = path.resolve(__dirname, '..'), configPath = path.join(__dirname, 'omega-native-ai-sources.json');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const readConfig = () => JSON.parse(fs.readFileSync(configPath, 'utf8'));
function option(argv, key, fallback) {
  const at = argv.indexOf(key); if (at < 0) return fallback;
  if (!argv[at + 1] || argv[at + 1].startsWith('--')) throw new Error('Missing option: ' + key);
  return argv[at + 1];
}
function pairSource(cfg, type) {
  const pair = JSON.parse(fs.readFileSync(path.join(root, cfg.pairConfig), 'utf8')).sources.find(item => item.type === type);
  if (!pair) throw new Error('The original Omega pair is missing: ' + type);
  return pair;
}
function verifyOriginal(cfg) {
  const r = cfg.wardOriginal, bytes = fs.readFileSync(path.join(root, r.file)), image = PNG.sync.read(bytes), f = r.frame;
  if (hash(bytes) !== r.sha256) throw new Error('The authoritative Ai original PNG changed.');
  g.validateRegion(image, f);
  const body = g.rectangle(f.x + f.body.x, f.y + f.body.y, f.body.width, f.body.height);
  if (g.bounds(image, body).h !== f.body.height || Math.abs(f.body.height * r.sourceScale - cfg.displayTarget) > cfg.displayHeightTolerance)
    throw new Error('The original neutral body or fixed scale changed.');
}
function measure(source, image, cfg) {
  const grid = source.grid, columns = grid.columns, rows = grid.rows;
  if (!Number.isInteger(columns) || !Number.isInteger(rows) || columns * rows !== 8) throw new Error('Ai needs eight complete cells.');
  g.validateCuts(grid.xCuts, image.width, columns); g.validateCuts(grid.yCuts, image.height, rows);
  const order = source.frameOrder || [0, 1, 2, 3, 4, 5, 6, 7];
  if (order.length !== 8 || new Set(order).size !== 8 || order.some(n => !Number.isInteger(n) || n < 0 || n > 7) || order[0] !== 0 || order[7] !== 7)
    throw new Error('Ai playback must use all eight generated cells and retain neutral0/7.');
  return order.map((sourceFrame, playbackFrame) => {
    const row = Math.floor(sourceFrame / columns), col = sourceFrame % columns, hint = source.frameHints?.[sourceFrame] || {};
    const area = hint.region || g.rectangle(grid.xCuts[col], grid.yCuts[row], grid.xCuts[col + 1] - grid.xCuts[col], grid.yCuts[row + 1] - grid.yCuts[row]);
    const solid = g.bounds(image, area);
    if (solid.x <= area.x || solid.y <= area.y || solid.x + solid.w >= area.x + area.w || solid.y + solid.h >= area.y + area.h)
      throw new Error('Ai art touches a source-cell or canvas edge: ' + source.type + ':' + sourceFrame);
    const body = hint.bodyRegion ? g.bounds(image, hint.bodyRegion) : g.components(image, area)[0];
    if (!body || body.h < 64) throw new Error('A complete Ai body could not be identified.');
    // Read the shoes at the bottom of the body, independent of extended hands.
    const top = body.y + Math.floor(body.h * .92);
    const footBox = g.bounds(image, g.rectangle(body.x, top, body.w, body.y + body.h - top));
    const foot = hint.foot || { x: footBox.x + footBox.w / 2, y: footBox.y + footBox.h };
    const head = hint.head || { x: body.x + body.w * .5, y: body.y + body.h * .18 };
    const visible = g.bounds(image, area, true, cfg.cropAlphaThreshold), pad = cfg.cropPadding;
    const crop = g.rectangle(Math.max(area.x, visible.x - pad), Math.max(area.y, visible.y - pad), 1, 1);
    crop.w = Math.min(area.x + area.w, visible.x + visible.w + pad) - crop.x;
    crop.h = Math.min(area.y + area.h, visible.y + visible.h + pad) - crop.y;
    if (foot.x < crop.x || foot.x > crop.x + crop.w || foot.y < crop.y || foot.y > crop.y + crop.h) throw new Error('Ai foot anchor is outside the complete crop.');
    let highAlphaPixels = 0, highAlphaPreservedPixels = 0, lowAlphaClippedPixels = 0, maxClippedAlpha = 0;
    for (let y = area.y; y < area.y + area.h; y++) for (let x = area.x; x < area.x + area.w; x++) {
      const alpha = image.data[(y * image.width + x) * 4 + 3]; if (!alpha) continue;
      const inside = x >= crop.x && x < crop.x + crop.w && y >= crop.y && y < crop.y + crop.h;
      if (alpha >= 128) { highAlphaPixels++; if (inside) highAlphaPreservedPixels++; else throw new Error('Opaque Ai or prop pixels were cropped.'); }
      if (!inside) { if (alpha > cfg.cropAlphaThreshold) throw new Error('Visible Ai pixels exceed the crop.'); lowAlphaClippedPixels++; maxClippedAlpha = Math.max(maxClippedAlpha, alpha); }
    }
    return { body, foot, frame: { sourceCell: source.id + ':' + sourceFrame, sourceFrame, playbackFrame,
      x: crop.x, y: crop.y, w: crop.w, h: crop.h, anchorX: foot.x - crop.x, anchorY: foot.y - crop.y,
      body: { x: body.x - crop.x, y: body.y - crop.y, width: body.w, height: body.h },
      head: { x: head.x - crop.x, y: head.y - crop.y } },
      pixelAudit: { sourceFrame, playbackFrame, highAlphaPixels, highAlphaPreservedPixels, droppedHighAlphaPixels: 0, lowAlphaClippedPixels, maxClippedAlpha } };
  });
}
function heightAudit(cells, cfg, reviewed) {
  const measured = [0, 7].map(frame => ({ frame, sourceFrame: cells[frame].frame.sourceFrame, height: cells[frame].body.h,
    body: g.rectangle(cells[frame].body.x, cells[frame].body.y, cells[frame].body.w, cells[frame].body.h) }));
  if (measured.some(item => item.height < cfg.minimumNeutralSourceHeight)) throw new Error('Ai neutral source is too small for the high-resolution replacement.');
  const scale = cfg.displayTarget * measured.reduce((n, item) => n + item.height, 0) / measured.reduce((n, item) => n + item.height ** 2, 0);
  const displayed = measured.map(item => item.height * scale);
  const audit = { status: reviewed ? 'approved' : 'pending', calibration: 'least-squares-generated-neutral0-and7', targetHeight: cfg.displayTarget,
    acceptedDisplayError: cfg.displayHeightTolerance, measured,
    generatedStandingRange: { min: Math.min(...displayed), max: Math.max(...displayed), maxAbsError: Math.max(...displayed.map(n => Math.abs(n - cfg.displayTarget))) },
    qaNote: 'One fixed scale per complete source. Optional wardOriginal neutral frames select an immutable source with its own fixed scale. No per-frame resizing or body-part assembly.' };
  if (reviewed && audit.generatedStandingRange.maxAbsError > cfg.displayHeightTolerance + 1e-6) throw new Error('Generated Ai neutral0/7 exceeds the shared tolerance.');
  return { scale, audit };
}
function prepare(file, argv, cfg) {
  const type = option(argv, '--type', ''), id = option(argv, '--id', 'omega-ai-' + type.replaceAll('_', '-') + '-v1');
  if (!cfg.expectedTypes.includes(type) || !/^[a-z0-9][a-z0-9-]+$/.test(id)) throw new Error('Choose an approved Ai replacement action and source id.');
  const input = path.resolve(file), bytes = fs.readFileSync(input), image = PNG.sync.read(bytes), digest = hash(bytes);
  const columns = Number(option(argv, '--columns', cfg.grid.columns)), rows = Number(option(argv, '--rows', cfg.grid.rows));
  if (!Number.isInteger(columns) || !Number.isInteger(rows) || columns * rows !== 8) throw new Error('Choose an eight-cell Ai grid.');
  const source = { id, type, file: id + '-' + digest.slice(0, 12) + '.png', sha256: digest, bytes: bytes.length, width: image.width, height: image.height,
    originalInputFile: path.basename(input), basePairSourceSha256: pairSource(cfg, type).sha256, origin: 'direct-authoritative-ward-original-Ai-reference',
    grid: { columns, rows, xCuts: g.safeCuts(image, 'x', columns), yCuts: g.safeCuts(image, 'y', rows) },
    originalNeutralFrames: (cfg.originalNeutralFrames[type] || []).slice() };
  const noteFile = option(argv, '--source-notes', null);
  if (noteFile) for (const [key, value] of Object.entries(JSON.parse(fs.readFileSync(path.resolve(noteFile), 'utf8')))) {
    if (!['frameHints', 'frameOrder', 'originalNeutralFrames', 'qaNote', 'identityAudit'].includes(key)) throw new Error('Unsupported Ai source note: ' + key);
    source[key] = value;
  }
  if (argv.includes('--reviewed') && (source.identityAudit?.status !== 'approved' || source.identityAudit?.referenceSha256 !== cfg.wardOriginal.sha256))
    throw new Error('Record the direct ward-original face/appearance review in identityAudit before registration.');
  const cells = measure(source, image, cfg), height = heightAudit(cells, cfg, argv.includes('--reviewed'));
  source.sourceScale = height.scale; source.heightAudit = height.audit; source.pixelAudit = cells.map(cell => cell.pixelAudit);
  return { source, input, cells };
}
function buildReplacements({ requireComplete = false } = {}) {
  const cfg = readConfig(); verifyOriginal(cfg);
  const types = {}, reports = [], hashes = new Set(), generatedCells = new Set();
  for (const source of cfg.sources) {
    if (!cfg.expectedTypes.includes(source.type) || types[source.type]) throw new Error('Unexpected or duplicate Ai replacement type.');
    const bytes = fs.readFileSync(path.join(root, cfg.sourceDirectory, source.file)), image = PNG.sync.read(bytes);
    if (hash(bytes) !== source.sha256 || bytes.length !== source.bytes || image.width !== source.width || image.height !== source.height) throw new Error('Immutable Ai PNG changed: ' + source.file);
    if (hashes.has(source.sha256)) throw new Error('An Ai PNG was reused for different actions.'); hashes.add(source.sha256);
    if (pairSource(cfg, source.type).sha256 !== source.basePairSourceSha256) throw new Error('The paired Omega source changed after Ai alignment review.');
    if (source.heightAudit?.status === 'approved' && (source.identityAudit?.status !== 'approved' || source.identityAudit?.referenceSha256 !== cfg.wardOriginal.sha256))
      throw new Error('The Ai source has no approved review against its exact appearance reference.');
    const cells = measure(source, image, cfg), height = heightAudit(cells, cfg, source.heightAudit?.status === 'approved');
    if (Math.abs(height.scale - source.sourceScale) > 1e-12 || JSON.stringify(height.audit) !== JSON.stringify(source.heightAudit)) throw new Error('Ai height audit or fixed scale is stale: ' + source.id);
    if (JSON.stringify(cells.map(cell => cell.pixelAudit)) !== JSON.stringify(source.pixelAudit)) throw new Error('Ai complete-frame pixel audit is stale.');
    const neutral = source.originalNeutralFrames || [];
    if (!Array.isArray(neutral) || new Set(neutral).size !== neutral.length || neutral.some(frame => frame !== 0 && frame !== 7)) throw new Error('Only reviewed entry/exit frames may select wardOriginal.');
    const frames = cells.map((cell, playbackFrame) => {
      if (generatedCells.has(cell.frame.sourceCell)) throw new Error('An Ai source cell was indexed twice.'); generatedCells.add(cell.frame.sourceCell);
      return neutral.includes(playbackFrame) ? { ...cfg.wardOriginal.frame, body: { ...cfg.wardOriginal.frame.body }, head: { ...cfg.wardOriginal.frame.head },
        sourceKey: 'wardOriginal', sourceCell: 'wardOriginal:0', playbackFrame, generatedSourceFrame: cell.frame.sourceFrame } : cell.frame;
    });
    types[source.type] = { src: cfg.sourceDirectory + '/' + source.file, sourceSha256: source.sha256, sourceScale: source.sourceScale,
      pixelGrid: 1, mirrorWithFacing: false, sourceRevision: cfg.sourceRevision, frames,
      ...(neutral.length ? { sources: { wardOriginal: { src: cfg.wardOriginal.file, sourceSha256: cfg.wardOriginal.sha256, sourceScale: cfg.wardOriginal.sourceScale, pixelGrid: 1 } } } : {}) };
    reports.push({ id: source.id, type: source.type, file: source.file, sha256: source.sha256, bytes: source.bytes, sourceScale: source.sourceScale,
      generatedStandingRange: source.heightAudit.generatedStandingRange, originalNeutralFrames: neutral, generatedFrames: cells.length,
      selectedGeneratedFrames: cells.length - neutral.length, basePairSourceSha256: source.basePairSourceSha256, heightStatus: source.heightAudit.status });
  }
  const shape = { sources: reports.length, types: Object.keys(types).length, frames: generatedCells.size };
  if (requireComplete || cfg.expectedShape.complete) {
    for (const key of Object.keys(shape)) if (shape[key] !== cfg.expectedShape[key]) throw new Error('Ai inventory differs from expected ' + key + '.');
    if (reports.some(report => report.heightStatus !== 'approved')) throw new Error('An Ai identity/height review is pending.');
    const known = new Set(cfg.sources.map(source => source.file));
    if (fs.readdirSync(path.join(root, cfg.sourceDirectory)).some(file => file.endsWith('.png') && !known.has(file))) throw new Error('Unregistered Ai drafts remain in the production source folder.');
  }
  return { sourceRevision: cfg.sourceRevision, types, report: { ...shape, immutableBytesVerified: true, reports } };
}
function main() {
  const argv = process.argv.slice(2), cfg = readConfig(), inspect = option(argv, '--inspect', null), input = option(argv, '--register', null);
  if (inspect) { const p = prepare(inspect, argv, cfg); process.stdout.write(JSON.stringify({ source: p.source, frames: p.cells.map(cell => cell.frame) }, null, 2) + '\n'); return; }
  if (input) {
    if (argv.includes('--check') || argv.includes('--seal')) throw new Error('Register Ai separately from check/seal.');
    const p = prepare(input, argv, cfg), source = p.source, oldId = option(argv, '--replace', null), previous = cfg.sources.find(item => item.id === oldId);
    if (oldId && !previous) throw new Error('Cannot replace a missing Ai source.');
    if (previous && previous.type !== source.type) throw new Error('An Ai replacement must preserve its action.');
    if (cfg.sources.some(item => item !== previous && (item.id === source.id || item.type === source.type || item.sha256 === source.sha256))) throw new Error('Ai id, action or PNG is already registered.');
    const destination = path.join(root, cfg.sourceDirectory, source.file); fs.mkdirSync(path.dirname(destination), { recursive: true });
    if (fs.existsSync(destination)) throw new Error('Immutable Ai destination already exists.');
    fs.copyFileSync(p.input, destination); if (hash(fs.readFileSync(destination)) !== source.sha256) throw new Error('Ai copy failed SHA verification.');
    if (previous) cfg.sources[cfg.sources.indexOf(previous)] = source; else cfg.sources.push(source);
    fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2) + '\n');
    if (previous) { const oldPath = path.join(root, cfg.sourceDirectory, previous.file); if (fs.existsSync(oldPath) && hash(fs.readFileSync(oldPath)) === previous.sha256) fs.unlinkSync(oldPath); }
  }
  const built = buildReplacements({ requireComplete: argv.includes('--seal') });
  if (argv.includes('--seal')) { if (argv.includes('--check')) throw new Error('Use Ai --seal separately from --check.'); const latest = readConfig(); latest.expectedShape.complete = true; fs.writeFileSync(configPath, JSON.stringify(latest, null, 2) + '\n'); }
  process.stdout.write(JSON.stringify({ checked: argv.includes('--check'), ...built.report }, null, 2) + '\n');
}
module.exports = { buildReplacements };
if (require.main === module) try { main(); } catch (error) { process.stderr.write(error.stack + '\n'); process.exitCode = 1; }
