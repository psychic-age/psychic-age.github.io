#!/usr/bin/env node
'use strict';

// Decode for measurement only. Copy each generated PNG byte-for-byte.
// No PNG encoder, image resize, limb extraction, repainting, or strip packing.
// Inspect:  node tools/index-omega-native-motions.cjs --inspect /path.png --type standoff
// Register: node tools/index-omega-native-motions.cjs --register /path.png --type standoff --id omega-standoff-v1 --reviewed
// Replace:  add --replace previous-source-id after reviewing the replacement.
// Rebuild / verify: node tools/index-omega-native-motions.cjs [--check]
// Seal the final 20-sheet inventory: add --seal after all height audits are reviewed.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
function dependency(name) {
  try { return require(name); } catch (_) {
    return require(require.resolve(name, { paths: [process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean) }));
  }
}
const { PNG } = dependency('pngjs');
const root = path.resolve(__dirname, '..');
const configPath = path.join(__dirname, 'omega-native-motion-sources.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const argv = process.argv.slice(2), check = argv.includes('--check');
const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const rectangle = (x, y, w, h) => ({ x: Math.floor(x), y: Math.floor(y), w: Math.ceil(w), h: Math.ceil(h) });
function option(key, fallback) {
  const at = argv.indexOf(key);
  if (at < 0) return fallback;
  if (!argv[at + 1] || argv[at + 1].startsWith('--')) throw new Error('Missing option value: ' + key);
  return argv[at + 1];
}
function validateRegion(image, region) {
  if (!region || [region.x, region.y, region.w, region.h].some(n => !Number.isInteger(n)) ||
      region.x < 0 || region.y < 0 || region.w <= 0 || region.h <= 0 ||
      region.x + region.w > image.width || region.y + region.h > image.height)
    throw new Error('Measurement or crop region lies outside source: ' + JSON.stringify(region));
}
function bounds(image, region, required = true, threshold = config.alphaThreshold) {
  validateRegion(image, region);
  let left = region.x + region.w, top = region.y + region.h, right = -1, bottom = -1, count = 0;
  for (let y = region.y; y < region.y + region.h; y++) for (let x = region.x; x < region.x + region.w; x++) {
    if (image.data[(y * image.width + x) * 4 + 3] <= threshold) continue;
    left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y); count++;
  }
  if (!count) {
    if (required) throw new Error('A complete source frame or actor measurement is empty.');
    return null;
  }
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1, count };
}
function within(region, left, right, top = region.y, bottom = region.y + region.h) {
  const x = Math.max(region.x, Math.floor(left)), y = Math.max(region.y, Math.floor(top));
  const x1 = Math.min(region.x + region.w, Math.ceil(right)), y1 = Math.min(region.y + region.h, Math.ceil(bottom));
  if (x1 <= x || y1 <= y) throw new Error('Anatomical measurement region is empty.');
  return rectangle(x, y, x1 - x, y1 - y);
}
function safeCuts(image, axis, segments) {
  const length = axis === 'x' ? image.width : image.height, occupancy = new Uint32Array(length);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++)
    if (image.data[(y * image.width + x) * 4 + 3] > config.alphaThreshold) occupancy[axis === 'x' ? x : y]++;
  const gaps = [];
  for (let i = 0; i < length;) {
    if (occupancy[i]) { i++; continue; }
    const start = i;
    while (i < length && !occupancy[i]) i++;
    if (i - start >= 3) gaps.push({ center: Math.round((start + i) / 2) });
  }
  const cuts = [0];
  for (let i = 1; i < segments; i++) {
    const target = length * i / segments;
    const candidates = gaps.filter(gap => Math.abs(gap.center - target) <= length / segments * .30)
      .sort((a, b) => Math.abs(a.center - target) - Math.abs(b.center - target));
    if (!candidates.length) throw new Error('No transparent ' + axis + ' gutter near cell boundary ' + i + '. Inspect the image; do not mask or slice bodies.');
    cuts.push(candidates[0].center);
  }
  cuts.push(length); return cuts;
}
function validateCuts(cuts, length, segments) {
  if (!Array.isArray(cuts) || cuts.length !== segments + 1 || cuts[0] !== 0 || cuts[segments] !== length ||
      cuts.some((n, i) => !Number.isInteger(n) || (i && n <= cuts[i - 1]))) throw new Error('Invalid source grid.');
}
function components(image, region) {
  const total = region.w * region.h, seen = new Uint8Array(total), queue = new Int32Array(total), result = [];
  const opaque = (x, y) => image.data[((region.y + y) * image.width + region.x + x) * 4 + 3] > config.alphaThreshold;
  for (let y = 0; y < region.h; y++) for (let x = 0; x < region.w; x++) {
    const first = y * region.w + x;
    if (seen[first] || !opaque(x, y)) continue;
    let head = 0, tail = 1, left = x, right = x, top = y, bottom = y;
    queue[0] = first; seen[first] = 1;
    while (head < tail) {
      const current = queue[head++], cx = current % region.w, cy = Math.floor(current / region.w);
      left = Math.min(left, cx); right = Math.max(right, cx); top = Math.min(top, cy); bottom = Math.max(bottom, cy);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || nx >= region.w || ny < 0 || ny >= region.h) continue;
        const key = ny * region.w + nx;
        if (!seen[key] && opaque(nx, ny)) { seen[key] = 1; queue[tail++] = key; }
      }
    }
    if (tail >= 64) result.push({ x: region.x + left, y: region.y + top, w: right - left + 1, h: bottom - top + 1, count: tail });
  }
  return result.sort((a, b) => b.count - a.count);
}
function feet(image, body, kind, aiSide, override) {
  if (override) return { x: override.x, y: override.y };
  let region;
  if (kind === 'ai') {
    region = within(body, body.x + body.w * .15, body.x + body.w * .85, body.y + body.h * .86);
  } else {
    // Exclude the outer curled tail from the grounded body center.
    region = aiSide === 'left' ?
      within(body, body.x, body.x + body.w * .79, body.y + body.h * .84) :
      within(body, body.x + body.w * .21, body.x + body.w, body.y + body.h * .84);
  }
  const foot = bounds(image, region, false) || body;
  return { x: foot.x + foot.w / 2, y: foot.y + foot.h };
}
function measureCell(source, image, frameIndex) {
  const columns = source.grid.columns || config.grid.columns;
  const row = Math.floor(frameIndex / columns), col = frameIndex % columns;
  const hint = source.frameHints?.[frameIndex] || {};
  const grid = source.grid;
  const region = hint.region || rectangle(grid.xCuts[col], grid.yCuts[row],
    grid.xCuts[col + 1] - grid.xCuts[col], grid.yCuts[row + 1] - grid.yCuts[row]);
  validateRegion(image, region);
  const visible = bounds(image, region);
  if ((visible.x <= region.x || visible.y <= region.y ||
       visible.x + visible.w >= region.x + region.w || visible.y + visible.h >= region.y + region.h) && !hint.allowBoundaryContact)
    throw new Error('Opaque art touches a source-cell boundary: ' + source.id + ':' + frameIndex);
  const bodies = components(image, region), side = source.aiSide;
  const center = visible.x + visible.w / 2;
  let omega = bodies[0], ai = bodies.find(body => body !== omega &&
    (side === 'left' ? body.x + body.w / 2 < center : body.x + body.w / 2 > center));
  const separateBodies = !!ai && !!omega &&
    (side === 'left' ? ai.x + ai.w / 2 < omega.x + omega.w / 2 : ai.x + ai.w / 2 > omega.x + omega.w / 2);
  if (!separateBodies) {
    const split = finite(hint.splitX, visible.x + visible.w * (side === 'left' ? .28 : .72));
    const overlap = finite(hint.overlap, visible.w * .025);
    const aiRegion = side === 'left' ? within(visible, visible.x, split + overlap) : within(visible, split - overlap, visible.x + visible.w);
    const omegaRegion = side === 'left' ? within(visible, split - overlap, visible.x + visible.w) : within(visible, visible.x, split + overlap);
    ai = bounds(image, aiRegion); omega = bounds(image, omegaRegion);
  }
  if (hint.aiRegion) ai = bounds(image, hint.aiRegion);
  if (hint.omegaRegion) omega = bounds(image, hint.omegaRegion);
  const aiAnchor = feet(image, ai, 'ai', side, hint.aiAnchor);
  const omegaAnchor = feet(image, omega, 'omega', side, hint.omegaAnchor);
  const pad = config.cropPadding;
  const crop = rectangle(Math.max(region.x, visible.x - pad), Math.max(region.y, visible.y - pad), 1, 1);
  crop.w = Math.min(region.x + region.w, visible.x + visible.w + pad) - crop.x;
  crop.h = Math.min(region.y + region.h, visible.y + visible.h + pad) - crop.y;
  const ground = finite(hint.groundY, finite(source.groundByRow?.[row], Math.max(aiAnchor.y, omegaAnchor.y)));
  const anchor = hint.anchor || { x: (aiAnchor.x + omegaAnchor.x) / 2, y: ground };
  const localPoint = point => ({ x: point.x - crop.x, y: point.y - crop.y });
  const localBox = body => ({ x: body.x - crop.x, y: body.y - crop.y, width: body.w, height: body.h });
  const aiHead = hint.aiHead || { x: ai.x + ai.w * .5, y: ai.y + ai.h * .18 };
  const omegaHead = hint.omegaHead || { x: omega.x + omega.w * (side === 'left' ? .24 : .76), y: omega.y + omega.h * .30 };
  const frame = { sourceCell: source.id + ':' + frameIndex, sourceFrame: frameIndex,
    x: crop.x, y: crop.y, w: crop.w, h: crop.h, anchorX: anchor.x - crop.x, anchorY: anchor.y - crop.y,
    ai: localBox(ai), omega: localBox(omega), aiAnchor: localPoint(aiAnchor), omegaAnchor: localPoint(omegaAnchor),
    aiHead: localPoint(aiHead), omegaHead: localPoint(omegaHead) };
  return { frame, region, visible, ai, omega, aiAnchor, omegaAnchor, separateBodies };
}
function cellsFor(source, image) {
  const columns = source.grid.columns || config.grid.columns, rows = source.grid.rows || config.grid.rows;
  if (columns * rows !== 8) throw new Error('An Omega action must contain exactly eight complete frames.');
  validateCuts(source.grid.xCuts, image.width, columns);
  validateCuts(source.grid.yCuts, image.height, rows);
  const order = source.frameOrder || Array.from({ length: 8 }, (_, frame) => frame);
  if (order.length !== 8 || new Set(order).size !== 8 || order.some(frame => !Number.isInteger(frame) || frame < 0 || frame > 7) ||
      order[0] !== 0 || order[7] !== 7) throw new Error('Frame order must use all eight source cells once and keep neutral 0/7.');
  const cells = order.map(frame => measureCell(source, image, frame));
  if (source.renderMode === 'fullActorCrops' && source.actorScales)
    cells.forEach(cell => isolateFullActors(source, image, cell, cell.frame.sourceFrame));
  return cells;
}
function isolateFullActors(source, image, cell, frameIndex) {
  if (!cell.separateBodies) throw new Error('Full actors share a connected silhouette and cannot be separated safely: ' + source.id + ':' + frameIndex);
  const region = cell.region, threshold = finite(source.actorIsolationAlphaThreshold, config.actorIsolationAlphaThreshold);
  if (!Number.isInteger(threshold) || threshold < 0 || threshold > 127)
    throw new Error('Isolation must preserve every pixel with alpha >= 128.');
  const leftKind = source.aiSide === 'left' ? 'ai' : 'omega';
  const rightKind = leftKind === 'ai' ? 'omega' : 'ai', leftBody = cell[leftKind], rightBody = cell[rightKind];
  const leftEdge = leftBody.x + leftBody.w, rightEdge = rightBody.x;
  const occupancy = new Uint32Array(region.w);
  for (let y = region.y; y < region.y + region.h; y++) for (let x = region.x; x < region.x + region.w; x++)
    if (image.data[(y * image.width + x) * 4 + 3] > threshold) occupancy[x - region.x]++;
  const gaps = [];
  for (let x = 0; x < region.w;) {
    if (occupancy[x]) { x++; continue; }
    const start = x; while (x < region.w && !occupancy[x]) x++;
    const from = Math.max(region.x + start, leftEdge), to = Math.min(region.x + x, rightEdge);
    if (to - from >= config.actorMinimumGap) gaps.push({ from, to, width: to - from });
  }
  gaps.sort((a, b) => b.width - a.width);
  if (!gaps.length) throw new Error('No full-height transparent gap between complete actors: ' + source.id + ':' + frameIndex);
  const gap = gaps[0], cut = Math.floor((gap.from + gap.to) / 2), crops = {}, offsets = {};
  const commonAnchor = { x: cell.frame.x + cell.frame.anchorX, y: cell.frame.y + cell.frame.anchorY };
  const hint = source.frameHints?.[frameIndex] || {};
  for (const kind of ['ai', 'omega']) {
    const sideRegion = kind === leftKind ? within(region, region.x, cut) : within(region, cut, region.x + region.w);
    const visible = bounds(image, sideRegion, true, threshold), padding = config.cropPadding;
    const crop = rectangle(Math.max(sideRegion.x, visible.x - padding), Math.max(sideRegion.y, visible.y - padding), 1, 1);
    crop.w = Math.min(sideRegion.x + sideRegion.w, visible.x + visible.w + padding) - crop.x;
    crop.h = Math.min(sideRegion.y + sideRegion.h, visible.y + visible.h + padding) - crop.y;
    const actor = cell[kind], foot = cell[kind + 'Anchor'];
    if (actor.x < crop.x || actor.y < crop.y || actor.x + actor.w > crop.x + crop.w || actor.y + actor.h > crop.y + crop.h)
      throw new Error('A complete actor extends outside its isolated crop: ' + source.id + ':' + frameIndex + ':' + kind);
    const head = cell.frame[kind + 'Head'];
    crops[kind] = { x: crop.x, y: crop.y, w: crop.w, h: crop.h,
      anchorX: foot.x - crop.x, anchorY: foot.y - crop.y,
      head: { x: cell.frame.x + head.x - crop.x, y: cell.frame.y + head.y - crop.y },
      body: { x: actor.x - crop.x, y: actor.y - crop.y, width: actor.w, height: actor.h } };
    const nearEdge = kind === leftKind ? actor.x + actor.w : actor.x;
    const edgeCorrection = source.preserveInnerEdges === false ? 0 :
      (nearEdge - foot.x) * (source.sourceScale - source.actorScales[kind]) / source.sourceScale;
    const airborne = (source.airborneFrames?.[frameIndex] || []).includes(kind);
    offsets[kind] = hint.actorOffsets?.[kind] || { x: foot.x - commonAnchor.x + edgeCorrection,
      y: airborne ? foot.y - commonAnchor.y : 0 };
    const adjustment = finite(source.actorSpacingAdjustmentPx?.[kind], 0);
    if (Math.abs(adjustment) > 64) throw new Error('Reviewed whole-actor spacing adjustment is too large.');
    offsets[kind] = { x: offsets[kind].x + adjustment / source.sourceScale, y: offsets[kind].y };
  }
  if (crops.ai.x < crops.omega.x + crops.omega.w && crops.ai.x + crops.ai.w > crops.omega.x)
    throw new Error('Isolated complete actor rectangles overlap.');
  let visiblePixels = 0, preservedPixels = 0, highAlphaPixels = 0, highAlphaPreservedPixels = 0;
  let lowAlphaHaloPixels = 0, lowAlphaHaloRetainedPixels = 0, clippedAlpha17To127Pixels = 0, maxClippedAlpha = 0;
  for (let y = region.y; y < region.y + region.h; y++) for (let x = region.x; x < region.x + region.w; x++) {
    const alpha = image.data[(y * image.width + x) * 4 + 3];
    if (!alpha) continue;
    const owners = Object.values(crops).filter(crop => x >= crop.x && x < crop.x + crop.w && y >= crop.y && y < crop.y + crop.h).length;
    if (alpha >= 128) {
      highAlphaPixels++;
      if (owners === 1) highAlphaPreservedPixels++;
      else throw new Error('Opaque actor, food or effect pixels are lost or duplicated: ' + source.id + ':' + frameIndex);
    } else {
      lowAlphaHaloPixels++;
      if (owners === 1) lowAlphaHaloRetainedPixels++;
      else {
        if (alpha > 16) clippedAlpha17To127Pixels++;
        maxClippedAlpha = Math.max(maxClippedAlpha, alpha);
      }
    }
    if (alpha > threshold) {
      visiblePixels++;
      if (owners !== 1) throw new Error('Visible actor or prop pixels are lost or duplicated by isolation: ' + source.id + ':' + frameIndex);
      preservedPixels++;
    }
  }
  cell.frame.fullActorCrops = crops; cell.frame.actorOffsets = offsets;
  cell.isolationAudit = { frame: frameIndex, alphaThreshold: threshold, alphaComparison: '>', transparentGap: gap, cutX: cut,
    rectanglesDisjoint: true, visiblePixels, preservedPixels, droppedVisiblePixels: 0, sharedActorPixels: 0,
    highAlphaDefinition: 'alpha >= 128', highAlphaPixels, highAlphaPreservedPixels, droppedHighAlphaPixels: 0,
    lowAlphaHaloDefinition: '0 < alpha < 128', lowAlphaHaloPixels, lowAlphaHaloRetainedPixels,
    lowAlphaHaloClippedPixels: lowAlphaHaloPixels - lowAlphaHaloRetainedPixels,
    clippedAlpha17To127Pixels, maxClippedAlpha };
}
function groundAudit(source, cells) {
  const scale = source.sourceScale;
  const frames = cells.map((cell, frame) => {
    const floor = cell.frame.y + cell.frame.anchorY;
    const independent = source.renderMode === 'fullActorCrops', offsets = cell.frame.actorOffsets;
    const originalDelta = (cell.aiAnchor.y - cell.omegaAnchor.y) * scale;
    return { frame, sourceFrame: cell.frame.sourceFrame, sourceFloorY: floor, aiFootY: cell.aiAnchor.y, omegaFootY: cell.omegaAnchor.y,
      sourceFeetDelta: cell.aiAnchor.y - cell.omegaAnchor.y,
      originalDisplayFeetDelta: originalDelta,
      displayFeetDelta: independent ? (offsets.ai.y - offsets.omega.y) * scale : originalDelta,
      aiAboveFloor: independent ? -offsets.ai.y * scale : (floor - cell.aiAnchor.y) * scale,
      omegaAboveFloor: independent ? -offsets.omega.y * scale : (floor - cell.omegaAnchor.y) * scale };
  });
  return { measurement: 'Signed Ai foot minus Omega foot; negative means Ai is higher. The source PNG is unchanged.',
    requiredGroundedFrames: source.groundedFrames || [0, 7],
    acceptedDisplayError: finite(source.acceptedGroundError, config.displayGroundTolerance),
    maxAbsNeutralFeetDelta: Math.max(Math.abs(frames[0].displayFeetDelta), Math.abs(frames[7].displayFeetDelta)),
    qaNote: 'Inspect all eight foot deltas. Authored airborne action frames may differ; neutral entry and exit must share the ground.',
    frames };
}
function generatedAudit(source, cells, reviewed) {
  const measured = [0, 7].map(frame => ({ frame, ai: cells[frame].ai.h, omega: cells[frame].omega.h,
    regions: { ai: rectangle(cells[frame].ai.x, cells[frame].ai.y, cells[frame].ai.w, cells[frame].ai.h),
      omega: rectangle(cells[frame].omega.x, cells[frame].omega.y, cells[frame].omega.w, cells[frame].omega.h) } }));
  const target = config.displayTargets;
  const leastSquares = measured.reduce((n, item) => n + item.ai * target.ai + item.omega * target.omega, 0) /
    measured.reduce((n, item) => n + item.ai ** 2 + item.omega ** 2, 0);
  const independent = source.renderMode === 'fullActorCrops', actorScales = independent ? {} : null;
  if (independent) for (const kind of ['ai', 'omega'])
    actorScales[kind] = measured.reduce((n, item) => n + item[kind] * target[kind], 0) /
      measured.reduce((n, item) => n + item[kind] ** 2, 0);
  const sourceScale = finite(source.sourceScale, independent ? actorScales.omega : leastSquares), standingRange = {};
  for (const kind of ['ai', 'omega']) {
    const heights = measured.map(item => item[kind] * (independent ? actorScales[kind] : sourceScale));
    standingRange[kind] = { min: Math.min(...heights), max: Math.max(...heights),
      maxAbsError: Math.max(...heights.map(height => Math.abs(height - target[kind]))) };
  }
  return { sourceScale, actorScales, audit: { status: reviewed ? 'approved' : 'pending',
    calibration: independent ? 'least-squares-per-complete-actor-entry-exit' :
      Number.isFinite(source.sourceScale) ? 'reviewed-uniform-sheet-scale' : 'least-squares-neutral-entry-exit',
    displayTarget: { ...target }, acceptedDisplayError: config.displayHeightTolerance,
    ...(source.acceptedDisplayErrorByActor ? { acceptedDisplayErrorByActor: { ...source.acceptedDisplayErrorByActor } } : {}),
    reviewedNeutralRawHeights: measured, standingRange,
    qaNote: independent ?
      'Complete PNG is immutable. Each intact actor is isolated across a verified vertical gap at alpha > ' +
      finite(source.actorIsolationAlphaThreshold, config.actorIsolationAlphaThreshold) +
      '. Every pixel with alpha >= 128 is retained exactly once. Lower-alpha crop exclusions are counted in isolationAudit. Each actor has one fixed scale for all eight frames calibrated from neutral 0/7. No limbs or faces are assembled; no per-frame scales.' :
      'Complete PNG is immutable. Frame 0 and frame 7 are neutral entry/exit references. All eight complete paired frames share one uniform scale. Bending and airborne animation frames do not define stature.' } };
}
function verifyAudit(source, image, scale) {
  const audit = source.heightAudit;
  if (!audit || !Array.isArray(audit.reviewedNeutralRawHeights)) throw new Error('Missing neutral entry/exit height audit: ' + source.id);
  const measured = audit.reviewedNeutralRawHeights;
  if (measured.length !== 2 || measured[0].frame !== 0 || measured[1].frame !== 7) throw new Error('Height audit must use neutral frames 0 and 7.');
  let numerator = 0, denominator = 0;
  for (const item of measured) for (const kind of ['ai', 'omega']) {
    if (!(item[kind] > 0) || !item.regions?.[kind]) throw new Error('Invalid neutral actor measurement: ' + source.id);
    if (bounds(image, item.regions[kind]).h !== item[kind]) throw new Error('Neutral source-pixel height changed: ' + source.id + ':' + item.frame + ':' + kind);
    numerator += item[kind] * audit.displayTarget[kind]; denominator += item[kind] ** 2;
  }
  if (audit.calibration === 'least-squares-neutral-entry-exit' && Math.abs(scale - numerator / denominator) > 1e-10)
    throw new Error('Source scale differs from neutral entry/exit calibration: ' + source.id);
  for (const kind of ['ai', 'omega']) {
    const independent = source.renderMode === 'fullActorCrops', actorScale = independent ? source.actorScales?.[kind] : scale;
    if (!(actorScale > .05 && actorScale < 8)) throw new Error('Missing fixed complete-actor scale: ' + source.id);
    if (independent) {
      const expected = measured.reduce((n, item) => n + item[kind] * audit.displayTarget[kind], 0) /
        measured.reduce((n, item) => n + item[kind] ** 2, 0);
      if (Math.abs(actorScale - expected) > 1e-10) throw new Error('Complete-actor scale differs from neutral 0/7 calibration: ' + source.id + ':' + kind);
    }
    const heights = measured.map(item => item[kind] * actorScale), target = audit.displayTarget[kind];
    const range = { min: Math.min(...heights), max: Math.max(...heights), maxAbsError: Math.max(...heights.map(height => Math.abs(height - target))) };
    if (!audit.standingRange?.[kind] || Object.keys(range).some(key => Math.abs(range[key] - audit.standingRange[kind][key]) > 1e-6))
      throw new Error('Documented neutral height range is stale: ' + source.id);
    const tolerance = finite(audit.acceptedDisplayErrorByActor?.[kind], finite(audit.acceptedDisplayError, config.displayHeightTolerance));
    if (kind === 'omega' && tolerance > config.displayHeightTolerance)
      throw new Error('Omega display height must retain the global tolerance.');
    if (tolerance > config.displayHeightTolerance &&
        !config.approvedHeightExceptions?.some(item => item.type === source.type && item.sha256 === source.sha256 && item[kind] === tolerance))
      throw new Error('Actor height exception lacks an explicit source-hash approval: ' + source.id + ':' + kind);
    if (audit.status === 'approved' && range.maxAbsError > tolerance + 1e-6)
      throw new Error('Neutral height is outside its reviewed tolerance: ' + source.id + ':' + kind);
  }
  return audit;
}
function makeSource(file) {
  const type = option('--type', ''), id = option('--id', 'omega-' + type.replaceAll('_', '-') + '-v1');
  if (!config.expectedTypes.includes(type) || !/^[a-z0-9][a-z0-9-]+$/.test(id)) throw new Error('Choose one of the twenty existing pair action keys and a valid source id.');
  const bytes = fs.readFileSync(path.resolve(file)), image = PNG.sync.read(bytes), sha256 = hash(bytes);
  const columns = Number(option('--columns', config.grid.columns)), rows = Number(option('--rows', config.grid.rows));
  if (!Number.isInteger(columns) || !Number.isInteger(rows) || columns < 1 || rows < 1 || columns * rows !== 8)
    throw new Error('Choose an eight-frame grid, such as --columns 2 --rows 4 or --columns 4 --rows 2.');
  const source = { id, type, file: id + '-' + sha256.slice(0, 12) + '.png', sha256, bytes: bytes.length,
    width: image.width, height: image.height, origin: 'generated-continuation-in-user-ward-style',
    aiSide: type === 'chase_reverse' ? 'right' : 'left',
    grid: { columns, rows, xCuts: safeCuts(image, 'x', columns), yCuts: safeCuts(image, 'y', rows) } };
  source.renderMode = option('--render-mode', 'wholePair');
  if (!['wholePair', 'fullActorCrops'].includes(source.renderMode)) throw new Error('Unknown render mode.');
  if (source.renderMode === 'fullActorCrops') source.preserveInnerEdges = true;
  const isolationAlpha = Number(option('--isolation-alpha', NaN));
  if (Number.isFinite(isolationAlpha)) {
    if (!Number.isInteger(isolationAlpha) || isolationAlpha < 0 || isolationAlpha > 127)
      throw new Error('--isolation-alpha is an exclusive threshold between 0 and 127.');
    source.actorIsolationAlphaThreshold = isolationAlpha;
  }
  const notesFile = option('--source-notes', null);
  if (notesFile) {
    const notes = JSON.parse(fs.readFileSync(path.resolve(notesFile), 'utf8'));
    const allowed = ['frameHints', 'frameOrder', 'airborneFrames', 'groundByRow', 'originalPromptKey', 'qaNote', 'ownedEffects', 'acceptedDisplayErrorByActor', 'actorSpacingAdjustmentPx', 'allowDestinationContact'];
    for (const key of Object.keys(notes)) {
      if (!allowed.includes(key)) throw new Error('Unsupported source note field: ' + key);
      source[key] = notes[key];
    }
  }
  source.originalInputFile = path.basename(file);
  const suppliedScale = Number(option('--source-scale', NaN));
  if (Number.isFinite(suppliedScale) && suppliedScale > 0) source.sourceScale = suppliedScale;
  const initial = cellsFor(source, image);
  const entryGround = Math.max(initial[0].aiAnchor.y, initial[0].omegaAnchor.y);
  const exitGround = Math.max(initial[7].aiAnchor.y, initial[7].omegaAnchor.y);
  // Rows share an authored floor. Interpolate the neutral row baselines so a
  // fully airborne middle frame keeps its gap above ground instead of being
  // dropped to the floor by its current visible-pixel bottom.
  if (!source.groundByRow) source.groundByRow = Array.from({ length: rows }, (_, row) => Math.round(rows === 1 ?
    (entryGround + exitGround) / 2 : entryGround + (exitGround - entryGround) * row / (rows - 1)));
  let cells = cellsFor(source, image);
  const measurement = generatedAudit(source, cells, argv.includes('--reviewed'));
  source.sourceScale = measurement.sourceScale; source.heightAudit = measurement.audit;
  if (measurement.actorScales) source.actorScales = measurement.actorScales;
  cells = cellsFor(source, image);
  if (source.renderMode === 'fullActorCrops') source.isolationAudit = cells.map(cell => cell.isolationAudit);
  verifyAudit(source, image, source.sourceScale);
  source.groundAudit = groundAudit(source, cells);
  if (source.heightAudit.status === 'approved' && source.groundAudit.requiredGroundedFrames.some(frame =>
      Math.abs(source.groundAudit.frames[frame].displayFeetDelta) > source.groundAudit.acceptedDisplayError))
    throw new Error('A reviewed neutral pose has mismatched actor ground heights: ' + source.id);
  return { source, image, cells, incoming: path.resolve(file) };
}
function register() {
  const file = option('--register', null);
  if (!file) return;
  if (check || argv.includes('--inspect')) throw new Error('Registration cannot be combined with check or inspection.');
  const prepared = makeSource(file), source = prepared.source;
  const previousId = option('--replace', null), previous = config.sources.find(item => item.id === previousId);
  if (previousId && !previous) throw new Error('Cannot replace an unregistered source: ' + previousId);
  if (config.sources.some(item => item !== previous && (item.id === source.id || item.type === source.type || item.sha256 === source.sha256)))
    throw new Error('Action, source id or PNG is already registered.');
  if (previous && previous.type !== source.type) throw new Error('A replacement must preserve the action key.');
  if (previous?.ownedEffects) source.ownedEffects = previous.ownedEffects;
  const destination = path.join(root, config.sourceDirectory, source.file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (fs.existsSync(destination)) throw new Error('Immutable source destination already exists.');
  fs.copyFileSync(prepared.incoming, destination);
  if (hash(fs.readFileSync(destination)) !== source.sha256) throw new Error('Immutable source copy failed verification.');
  if (previous) config.sources[config.sources.indexOf(previous)] = source; else config.sources.push(source);
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  if (previous && previous.file !== source.file) {
    const oldPath = path.join(root, config.sourceDirectory, previous.file);
    if (fs.existsSync(oldPath) && hash(fs.readFileSync(oldPath)) === previous.sha256) fs.unlinkSync(oldPath);
  }
}
function encode(manifest) {
  return '/* Complete Omega/Ai drawings in the approved ward style. Generated geometry only; source PNG bytes remain unchanged. */\n' +
    '(function(){\n\'use strict\';\nwindow.CityOmegaNativePairFrames=' + JSON.stringify(manifest, null, 1) + ';\n})();\n';
}
function main() {
  const inspect = option('--inspect', null);
  if (inspect) {
    const prepared = makeSource(inspect);
    process.stdout.write(JSON.stringify({ source: prepared.source, measurements: prepared.cells.map((cell, frame) =>
      ({ frame, region: cell.region, ai: cell.ai, omega: cell.omega, aiAnchor: cell.aiAnchor, omegaAnchor: cell.omegaAnchor, separateBodies: cell.separateBodies })) }, null, 2) + '\n');
    return;
  }
  register();
  const aiReplacements = require('./index-omega-native-ai.cjs').buildReplacements({
    requireComplete: config.expectedShape.complete || argv.includes('--seal')
  });
  for (const reference of config.appearanceReferences)
    if (hash(fs.readFileSync(path.join(root, reference.file))) !== reference.sha256) throw new Error('Appearance reference bytes changed: ' + reference.file);
  const manifest = { sourceRevision: config.sourceRevision, aiReplacementRevision: aiReplacements.sourceRevision, types: {} }, hashes = new Set(), cells = new Set(), reports = [];
  for (const source of config.sources) {
    const bytes = fs.readFileSync(path.join(root, config.sourceDirectory, source.file)), image = PNG.sync.read(bytes);
    if (hash(bytes) !== source.sha256 || bytes.length !== source.bytes) throw new Error('Immutable source bytes changed: ' + source.file);
    if (hashes.has(source.sha256)) throw new Error('A PNG was reused for different actions.'); hashes.add(source.sha256);
    if (image.width !== source.width || image.height !== source.height) throw new Error('Source dimensions changed.');
    if (!config.expectedTypes.includes(source.type) || manifest.types[source.type]) throw new Error('Unexpected or duplicate pair action: ' + source.type);
    const expectedSide = source.type === 'chase_reverse' ? 'right' : 'left';
    if (source.aiSide !== expectedSide) throw new Error('Authored character sides differ from the action contract: ' + source.type);
    const measured = cellsFor(source, image), scale = source.sourceScale;
    if (!(scale > .05 && scale < 8)) throw new Error('Invalid fixed sheet scale: ' + source.id);
    const audit = verifyAudit(source, image, scale);
    if (argv.includes('--refresh-audits') && !check && source.renderMode === 'fullActorCrops')
      source.isolationAudit = measured.map(cell => cell.isolationAudit);
    if (source.renderMode === 'fullActorCrops' && JSON.stringify(source.isolationAudit) !== JSON.stringify(measured.map(cell => cell.isolationAudit)))
      throw new Error('Complete-actor isolation measurements are stale: ' + source.id);
    const ground = groundAudit(source, measured);
    if (argv.includes('--refresh-audits') && !check) source.groundAudit = ground;
    if (source.groundAudit && JSON.stringify(source.groundAudit) !== JSON.stringify(ground))
      throw new Error('Recorded foot-ground measurements are stale: ' + source.id);
    if (audit.status === 'approved' && ground.requiredGroundedFrames.some(frame =>
        Math.abs(ground.frames[frame].displayFeetDelta) > ground.acceptedDisplayError))
      throw new Error('Reviewed actor ground heights differ beyond tolerance: ' + source.id);
    for (const cell of measured) {
      if (cells.has(cell.frame.sourceCell)) throw new Error('Source frame was reused.'); cells.add(cell.frame.sourceCell);
      if (cell.frame.w * scale > 788 || cell.frame.h * scale > 452) throw new Error('Whole paired frame does not fit at its reviewed scale: ' + cell.frame.sourceCell);
    }
    manifest.types[source.type] = { mode: 'pair', src: config.sourceDirectory + '/' + source.file,
      sourceFile: source.file, sourceSha256: source.sha256, sourceScale: scale, scale, pixelGrid: 1,
      entryFrame: 0, exitFrame: 7, aiSide: source.aiSide, omegaSide: source.aiSide === 'left' ? 'right' : 'left',
      mirrorWithFacing: false, nativeFacing: source.aiSide === 'left' ? -1 : 1,
      fps: finite(source.fps, 4), loop: false, displayTargets: { ...config.displayTargets },
      renderMode: source.renderMode || 'wholePair',
      ...(source.renderMode === 'fullActorCrops' ? { actorScales: { ...source.actorScales } } : {}),
      ...(source.frameOrder ? { sourceFrameOrder: source.frameOrder.slice() } : {}),
      ...(source.actorSpacingAdjustmentPx ? { actorSpacingAdjustmentPx: { ...source.actorSpacingAdjustmentPx } } : {}),
      ...(source.allowDestinationContact === true ? { allowDestinationContact: true } : {}),
      ...(aiReplacements.types[source.type] ? { actorReplacement: { ai: aiReplacements.types[source.type] } } : {}),
      frames: measured.map(cell => cell.frame), ...(source.ownedEffects ? { ownedEffects: source.ownedEffects } : {}) };
    reports.push({ id: source.id, type: source.type, file: source.file, frames: 8, sourceScale: scale,
      sha256: source.sha256, renderMode: source.renderMode || 'wholePair', actorScales: source.actorScales,
      heightStatus: audit.status, standingRange: audit.standingRange, groundAudit: ground,
      ...(source.isolationAudit ? { isolationAudit: source.isolationAudit } : {}) });
  }
  const shape = { sources: reports.length, types: Object.keys(manifest.types).length, frames: cells.size };
  if (config.expectedShape.complete || argv.includes('--seal')) {
    for (const key of Object.keys(shape)) if (shape[key] !== config.expectedShape[key]) throw new Error('Final inventory differs from expected ' + key + '.');
    if (config.expectedTypes.some(type => !manifest.types[type])) throw new Error('A required native pair action is missing.');
    if (reports.some(report => report.heightStatus !== 'approved')) throw new Error('A final source still lacks reviewed neutral entry/exit heights.');
    const expected = new Set(config.sources.map(source => source.file));
    const extra = fs.readdirSync(path.join(root, config.sourceDirectory)).filter(file => file.endsWith('.png') && !expected.has(file));
    if (extra.length) throw new Error('Unregistered drafts remain in final source directory: ' + extra.join(', '));
  }
  if (argv.includes('--refresh-audits') && check) throw new Error('Use --refresh-audits separately from --check.');
  if (argv.includes('--refresh-audits')) fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  if (argv.includes('--seal')) {
    if (check) throw new Error('Use --seal separately from --check.');
    config.expectedShape.complete = true; fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  }
  const content = encode(manifest), destination = path.join(root, config.pairManifest);
  if (check) {
    if (fs.readFileSync(destination, 'utf8') !== content) throw new Error('Native Omega metadata is stale.');
  } else fs.writeFileSync(destination, content);
  process.stdout.write(JSON.stringify({ checked: check, ...shape, immutableBytesVerified: true, metadataOnly: true,
    aiReplacements: aiReplacements.report, reports }, null, 2) + '\n');
}
module.exports = { geometry: { bounds, components, safeCuts, rectangle, validateRegion, validateCuts } };
if (require.main === module) try { main(); } catch (error) { process.stderr.write(error.stack + '\n'); process.exitCode = 1; }
