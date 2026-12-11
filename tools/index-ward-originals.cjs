#!/usr/bin/env node
'use strict';

// Index the user's complete drawings without changing a single PNG byte.
// Pixels are decoded only to measure source rectangles and anatomical anchors.
// No PNG encoder, image transformation, atlas repacking or generation is used.
//
// Import: node tools/index-ward-originals.cjs --source-dir /path/to/extracted/pngs
// Rebuild: node tools/index-ward-originals.cjs
// Verify: node tools/index-ward-originals.cjs --check
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
function dependency(name) {
  try { return require(name); } catch (_) {
    return require(require.resolve(name, { paths: [process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean) }));
  }
}
const { PNG } = dependency('pngjs');
const project = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'ward-original-sources.json'), 'utf8'));
const args = process.argv.slice(2);
const flag = name => args.includes(name);
function option(name, fallback) {
  const index = args.indexOf(name);
  if (index < 0) return fallback;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error('Missing value for ' + name);
  return args[index + 1];
}
const check = flag('--check');
const sourceDirectory = path.join(project, config.sourceDirectory);
const importDirectory = path.resolve(option('--source-dir', sourceDirectory));
const manifestFile = path.join(project, config.manifest);
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function boxFor(image, region, required = true) {
  let x0 = region.x + region.w, y0 = region.y + region.h, x1 = -1, y1 = -1, pixels = 0;
  for (let y = region.y; y < region.y + region.h; y++) {
    for (let x = region.x; x < region.x + region.w; x++) {
      if (image.data[(y * image.width + x) * 4 + 3] <= config.alphaThreshold) continue;
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); pixels++;
    }
  }
  if (!pixels) {
    if (required) throw new Error('Empty source region: ' + JSON.stringify(region));
    return null;
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, pixels };
}
function regionFor(source, row, column) {
  const override = source.cellOverrides?.[row + ':' + column];
  if (override) return { ...override };
  const edges = config.gridEdges;
  return { x: edges[column], y: edges[row], w: edges[column + 1] - edges[column], h: edges[row + 1] - edges[row] };
}
function intersect(region, left, right, top = region.y, bottom = region.y + region.h) {
  const x = Math.max(region.x, Math.floor(left));
  const y = Math.max(region.y, Math.floor(top));
  const x1 = Math.min(region.x + region.w, Math.ceil(right));
  const y1 = Math.min(region.y + region.h, Math.ceil(bottom));
  if (x1 <= x || y1 <= y) throw new Error('Invalid anatomical region.');
  return { x, y, w: x1 - x, h: y1 - y };
}

const handOffsets = {
  ai_book_turn: [12, .54], ai_drink: [0, .48], ai_cake_bite: [22, .53], ai_paper_fold: [0, .58],
  ai_brush_hair: [-18, .47], ai_stretch: [0, .38], ai_water_plant: [46, .59], ai_float_object: [50, .56],
  ai_draw_sketch: [27, .54], ai_hug_pillow: [0, .53], ai_tidy_books: [52, .73], ai_roll_ball: [32, .73],
  ed_chart_write: [16, .54], ed_book_turn: [0, .56], ed_make_tea: [20, .56], ed_coat_adjust: [0, .48],
  ed_tray_carry: [0, .58], ed_tidy_bed: [76, .60], ed_wash_hands: [56, .55], ed_seated_rest: [0, .65],
  ed_check_watch: [0, .54], ed_pick_up_pen: [35, .76], ed_polish_stethoscope: [0, .55], ed_adjust_lamp: [65, .54]
};

function frameFor(source, image, row, column) {
  const region = regionFor(source, row, column);
  if ([region.x, region.y, region.w, region.h].some(n => !Number.isInteger(n)) || region.x < 0 || region.y < 0 ||
      region.x + region.w > image.width || region.y + region.h > image.height) throw new Error('Invalid source cell in ' + source.file);
  const visible = boxFor(image, region);
  const padding = config.cropPadding;
  const x = Math.max(region.x, visible.x - padding), y = Math.max(region.y, visible.y - padding);
  const w = Math.min(region.x + region.w, visible.x + visible.w + padding) - x;
  const h = Math.min(region.y + region.h, visible.y + visible.h + padding) - y;
  const center = source.anchorXs[row][column];
  const horizontal = (source.horizontalFrames || []).includes(row + ':' + column);
  // A narrow anatomical band keeps the bedside, sink, plant and lamp from
  // changing the figure's ground level or horizontal origin.
  const groundBox = horizontal ? visible : boxFor(image, intersect(region, center - 48, center + 49));
  const ground = groundBox.y + groundBox.h;
  const body = horizontal ? visible : boxFor(image, intersect(region, center - 82, center + 83));
  const headTop = horizontal ? visible.y : boxFor(image, intersect(region, center - 62, center + 63, visible.y, Math.min(ground, visible.y + 125))).y;
  const headX = horizontal ? visible.x + Math.min(70, visible.w * .23) : center;
  const headY = horizontal ? visible.y + visible.h * .55 : headTop + Math.min(76, (ground - headTop) * .25);
  const action = source.rows[row];
  const handHint = handOffsets[action] || [15, .57];
  const handsX = horizontal ? visible.x + visible.w * .24 : center + handHint[0];
  const handsY = horizontal ? visible.y + visible.h * .78 : headTop + (ground - headTop) * handHint[1];
  const localPoint = (px, py) => ({ x: Math.round(clamp(px - x, 0, w)), y: Math.round(clamp(py - y, 0, h)) });
  const frame = {
    sourceCell: source.id + ':' + row + ':' + column,
    sourceFrame: row * 4 + column,
    x, y, w, h,
    anchorX: Math.round(center - x),
    anchorY: ground - y,
    body: { x: body.x - x, y: body.y - y, width: body.w, height: body.h },
    head: localPoint(headX, headY),
    hands: localPoint(handsX, handsY)
  };
  if (frame.anchorX < 0 || frame.anchorX > w || frame.anchorY < 0 || frame.anchorY > h) throw new Error('Anchor outside source crop: ' + frame.sourceCell);
  return frame;
}

function clipFor(source, image, frames, extra = {}) {
  const character = config.characters[source.character];
  return {
    src: config.sourceDirectory + '/' + source.file,
    sourceFile: source.file,
    sourceSha256: source.sha256,
    sourceScale: character.targetHeight / character.referenceHeight,
    sourceReferenceHeight: character.referenceHeight,
    targetHeight: character.targetHeight,
    pixelGrid: 1,
    fps: 3.5,
    mirrorWithFacing: false,
    nativeFacing: 1,
    loop: true,
    frames: frames.map(([row, column]) => frameFor(source, image, row, column)),
    ...extra
  };
}

function main() {
  if (config.sources.length !== 21 || config.sources.filter(source => source.status === 'active').length !== 10)
    throw new Error('The original source inventory must contain 21 sheets, with 10 active.');
  const result = { one: { base: null, clips: {}, transitions: {} }, eddie: { base: null, clips: {}, transitions: {} } };
  const records = [];
  for (const source of config.sources) {
    const input = path.join(importDirectory, source.file), target = path.join(sourceDirectory, source.file);
    const bytes = fs.readFileSync(input);
    if (bytes.length !== source.bytes || digest(bytes) !== source.sha256) throw new Error('Original bytes changed: ' + source.file);
    if (!check && path.resolve(input) !== path.resolve(target)) {
      fs.mkdirSync(sourceDirectory, { recursive: true });
      if (fs.existsSync(target) && digest(fs.readFileSync(target)) !== source.sha256) throw new Error('Refusing to replace a changed original: ' + source.file);
      if (!fs.existsSync(target)) fs.copyFileSync(input, target);
    }
    if (!fs.existsSync(target) || digest(fs.readFileSync(target)) !== source.sha256) throw new Error('Copied PNG is not byte-identical: ' + source.file);
    const image = PNG.sync.read(bytes);
    if (image.width !== source.width || image.height !== source.height) throw new Error('Unexpected source dimensions: ' + source.file);
    records.push({ file: source.file, sha256: source.sha256, bytes: source.bytes, active: source.status === 'active' });
    if (source.status !== 'active') continue;
    const actor = result[source.character];
    if (source.role === 'base') {
      if (actor.base) throw new Error('Duplicate base for ' + source.character);
      const cells = config.poseNames.map((_, index) => [Math.floor(index / 4), index % 4]);
      actor.base = clipFor(source, image, cells, { poseMap: Object.fromEntries(config.poseNames.map((name, index) => [name, index])) });
    } else if (source.role === 'transitions') {
      source.rows.forEach((name, row) => {
        const clip = clipFor(source, image, [0, 1, 2, 3].map(column => [row, column]), { loop: row === 0 });
        if (row === 0) actor.clips[name] = clip;
        else actor.transitions[name] = clip;
      });
    } else {
      source.rows.forEach((name, row) => {
        if (actor.clips[name]) throw new Error('Duplicate action ' + name);
        actor.clips[name] = clipFor(source, image, [0, 1, 2, 3].map(column => [row, column]));
      });
    }
  }
  let frameCount = 0;
  for (const [kind, actor] of Object.entries(result)) {
    if (!actor.base || actor.base.frames.length !== 16 || Object.keys(actor.clips).length !== 13 || Object.keys(actor.transitions).length !== 3)
      throw new Error('Incomplete original action catalogue: ' + kind);
    const all = [actor.base, ...Object.values(actor.clips), ...Object.values(actor.transitions)];
    const cells = all.flatMap(clip => clip.frames.map(frame => frame.sourceCell));
    if (new Set(cells).size !== cells.length) throw new Error('Duplicate source cell in ' + kind);
    frameCount += cells.length;
  }
  const content = '/* User-supplied original sprite drawings. Generated by tools/index-ward-originals.cjs.\n' +
    '   All PNG files are byte-identical to the upload. Rectangles and anchors only; no artwork is rebuilt.\n' +
    '   sourceScale is constant per character; pixelGrid is independent of sourceScale. */\n' +
    '(function(){\n\'use strict\';\nwindow.CityWardOriginalFrames=' + JSON.stringify(result, null, 1) + ';\n})();\n';
  if (check) {
    if (fs.readFileSync(manifestFile, 'utf8') !== content) throw new Error('Original frame manifest is stale; run node tools/index-ward-originals.cjs.');
  } else fs.writeFileSync(manifestFile, content);
  process.stdout.write(JSON.stringify({ checked: check, sources: records.length, activeSources: records.filter(record => record.active).length,
    originalBytes: records.reduce((sum, record) => sum + record.bytes, 0), frames: frameCount,
    originalBytesVerified: true, metadataOnly: true, manifest: config.manifest }) + '\n');
}
try { main(); } catch (error) { process.stderr.write(error.stack + '\n'); process.exitCode = 1; }
