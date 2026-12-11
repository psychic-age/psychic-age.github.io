#!/usr/bin/env node
'use strict';

// Mechanically package complete, already drawn pairs. No resizing, recolouring,
// body-part extraction, interpolation, or new animation frames happens here.
// Usage: node tools/pack-ward-sprites.cjs --source-dir /path/to/generated_images
// Add --allow-partial while the source sheets are still being generated.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
function dependency(name) {
  try { return require(name); } catch (_) {
    return require(require.resolve(name, { paths: [process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean) }));
  }
}
const { PNG } = dependency('pngjs');
const sharp = dependency('sharp');
const args = process.argv.slice(2);
const option = (key, fallback) => { const i = args.indexOf(key); return i < 0 ? fallback : args[i + 1]; };
const project = path.resolve(__dirname, '..');
const sourceDir = path.resolve(option('--source-dir', path.join(project, '..', 'generated_images')));
const outputDir = path.resolve(option('--out-dir', path.join(project, 'assets/companions/ward-v6')));
const manifestPath = path.resolve(option('--manifest', path.join(project, 'assets/companion-ward-sprite-frames.js')));
const partial = args.includes('--allow-partial');
const SOURCES = [
  { name: 'embraces', file: 'exec-6d1423f7-e0d6-41ae-a5c3-867d0636b970.png', rows: ['hug', 'side_hug', 'back_hug', 'shoulder_lean'] },
  { name: 'hands', file: 'exec-d2a01ac7-ba21-4c5d-969a-5485695c5f6e.png', rows: ['hand_hold', 'pinky', 'two_hand_hold', 'hand_warm'] },
  { name: 'hands-extra', file: 'exec-1a5f7f0c-759b-4396-8c8f-8da06c3bb818.png', rows: ['thumb_rub', 'palm_trace', 'high_five', 'arm_link'] },
  { name: 'grooming', file: 'exec-733c31e2-0dd5-4df7-ab01-4e6db83fa790.png', rows: ['head_pat', 'hair_tuck', 'hair_brush', 'cheek_touch'] },
  { name: 'clothing', file: 'exec-98b277bd-5747-4392-88ee-19c15c8bf120.png', rows: ['coat_tug', 'sleeve_tug', 'button_fix', 'shoulder_pat'] },
  { name: 'medical', file: 'exec-f0679a16-43b4-424b-826a-3eab62843ded.png', rows: ['blood_draw', 'blood_draw', 'bandage', 'forehead_check'], xCuts: [0, 316, 608, 900, 1243] },
  { name: 'care', file: 'exec-3094cad2-18e1-4d87-a68b-2418dc0872b1.png', rows: ['stethoscope', 'wrist', 'support', 'face_wipe'] },
  { name: 'rest-play', file: 'exec-bc508831-f006-48d8-838c-7941a6e9ef7b.png', rows: ['blanket_tuck', 'pillow_adjust', 'dance_pair', 'stretch_together'] },
  { name: 'balance', file: 'exec-bca682d5-dcf4-4062-8fd5-8514b1d58fb8.png', rows: ['balance_support', 'balance_support', 'balance_support', 'balance_support'] }
];

function bounds(image, threshold, region) {
  const r = region || { x: 0, y: 0, w: image.width, h: image.height };
  let left = r.x + r.w, right = -1, top = r.y + r.h, bottom = -1, count = 0;
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
    if (image.data[(y * image.width + x) * 4 + 3] <= threshold) continue;
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); count++;
  }
  if (!count) throw new Error('A source cell has no complete visible drawing.');
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1, right, bottom, count };
}

function gutterCuts(image, axis) {
  const n = axis === 'x' ? image.width : image.height;
  const occupancy = new Uint32Array(n);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++)
    if (image.data[(y * image.width + x) * 4 + 3] > 32) occupancy[axis === 'x' ? x : y]++;
  const gaps = [];
  for (let start = 0; start < n;) {
    if (occupancy[start]) { start++; continue; }
    let end = start + 1; while (end < n && !occupancy[end]) end++;
    if (end - start >= 3) gaps.push({ start, end, center: Math.round((start + end) / 2) });
    start = end;
  }
  const cuts = [0];
  for (let i = 1; i < 4; i++) {
    const target = n * i / 4;
    const candidates = gaps.filter(g => Math.abs(g.center - target) <= n / 4 * .30);
    candidates.sort((a, b) => Math.abs(a.center - target) - Math.abs(b.center - target));
    if (!candidates.length) throw new Error(`No safe transparent ${axis}-gutter near cell ${i}; inspect this sheet before cropping.`);
    cuts.push(candidates[0].center);
  }
  cuts.push(n);
  if (cuts.some((x, i) => i && x <= cuts[i - 1])) throw new Error('Invalid transparent gutter order.');
  return cuts;
}

function phaseMap(type) {
  const map = { reach: 0, touch: 1, hold: 2, squeeze: 2, sway: 2, release: 3,
    prepare: 0, support: 1, tourniquet: 1, clean: 1, insert: 1, draw: 2, withdraw: 2, press: 2, wrap: 2 };
  if (type === 'blood_draw') return { reach: 0, touch: 1, prepare: 0, support: 1, tourniquet: 1,
    clean: 2, insert: 3, draw: 4, withdraw: 5, press: 6, wrap: 7, hold: 7, squeeze: 7, sway: 7, release: 7 };
  if (type === 'bandage') return { ...map, clean: 1, press: 1, wrap: 2, hold: 2 };
  if (type === 'balance_support') return { ...map, reach: [0, 1, 2, 3], touch: [4, 5, 6, 7],
    hold: [8, 9, 10, 11], support: [8, 9, 10, 11],
    squeeze: [8, 9, 10, 11], sway: [8, 9, 10, 11], release: [12, 13, 14, 15] };
  return map;
}

function extract(source, image, row, col, xCuts, yCuts) {
  const cell = { x: xCuts[col], y: yCuts[row], w: xCuts[col + 1] - xCuts[col], h: yCuts[row + 1] - yCuts[row] };
  const visible = bounds(image, 32, cell), soft = bounds(image, 16, cell);
  const padding = 6;
  const crop = { x: Math.max(cell.x, soft.x - padding), y: Math.max(cell.y, soft.y - padding) };
  crop.w = Math.min(cell.x + cell.w, soft.right + 1 + padding) - crop.x;
  crop.h = Math.min(cell.y + cell.h, soft.bottom + 1 + padding) - crop.y;
  const anchor = { x: Math.round(visible.x + visible.w / 2), y: visible.bottom + 1 };
  const split = Math.round(visible.x + visible.w * .50);
  const overlap = Math.round(visible.w * .06);
  const ai = bounds(image, 32, { x: visible.x, y: visible.y, w: split + overlap - visible.x, h: visible.h });
  const eddie = bounds(image, 32, { x: split - overlap, y: visible.y, w: visible.right + 1 - split + overlap, h: visible.h });
  return { source, image, row, col, cell, visible, crop, anchor, ai, eddie };
}

function localBox(b, crop, offset) {
  return { x: b.x - crop.x + offset.x, y: b.y - crop.y + offset.y, width: b.w, height: b.h };
}

async function packType(type, cells) {
  const left = Math.max(...cells.map(f => f.anchor.x - f.crop.x));
  const right = Math.max(...cells.map(f => f.crop.x + f.crop.w - f.anchor.x));
  const above = Math.max(...cells.map(f => f.anchor.y - f.crop.y));
  const below = Math.max(...cells.map(f => f.crop.y + f.crop.h - f.anchor.y));
  const fw = left + right, fh = above + below, cols = Math.min(4, cells.length), rows = Math.ceil(cells.length / cols);
  const packed = { width: fw * cols, height: fh * rows, data: Buffer.alloc(fw * cols * fh * rows * 4) };
  const frames = [];
  const hashes = new Set();
  let discardedOpaque = 0;
  for (let i = 0; i < cells.length; i++) {
    const f = cells[i], px = i % cols * fw, py = Math.floor(i / cols) * fh;
    const offset = { x: left - (f.anchor.x - f.crop.x), y: above - (f.anchor.y - f.crop.y) };
    const raw = Buffer.alloc(f.crop.w * f.crop.h * 4);
    for (let y = 0; y < f.crop.h; y++) for (let x = 0; x < f.crop.w; x++) {
      const si = ((f.crop.y + y) * f.image.width + f.crop.x + x) * 4;
      const di = ((py + offset.y + y) * packed.width + px + offset.x + x) * 4;
      const ri = (y * f.crop.w + x) * 4;
      const alpha = f.image.data[si + 3];
      // RGB has no visual meaning at alpha zero. All nonzero-alpha pixels are exact.
      for (let channel = 0; channel < 4; channel++) {
        const value = alpha === 0 && channel < 3 ? 0 : f.image.data[si + channel];
        packed.data[di + channel] = raw[ri + channel] = value;
      }
    }
    for (let y = f.cell.y; y < f.cell.y + f.cell.h; y++) for (let x = f.cell.x; x < f.cell.x + f.cell.w; x++) {
      if (x >= f.crop.x && x < f.crop.x + f.crop.w && y >= f.crop.y && y < f.crop.y + f.crop.h) continue;
      if (f.image.data[(y * f.image.width + x) * 4 + 3] > 16) discardedOpaque++;
    }
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    if (hashes.has(hash)) throw new Error('Repeated source art in ' + type + ' frame ' + i);
    hashes.add(hash);
    const ai = localBox(f.ai, f.crop, offset), eddie = localBox(f.eddie, f.crop, offset);
    const handsX = Math.round((ai.x + ai.width + eddie.x) / 2);
    const contactHeight = /head_pat|hair_tuck|hair_brush|forehead_check/.test(type) ? .69 : /cheek_touch|face_wipe/.test(type) ? .59 : .37;
    frames.push({ sourceCell: f.source + ':' + f.row + ':' + f.col,
      x: px, y: py, w: fw, h: fh, anchorX: left, anchorY: above, ai, eddie,
      hands: { x: handsX, y: Math.round(above - f.visible.h * contactHeight) },
      hug: { x: Math.round(eddie.x + eddie.width * .43), y: Math.round(eddie.y + eddie.height * .62) } });
  }
  if (discardedOpaque) throw new Error('Clipped visible source pixels: ' + type);
  const referenceHeight = Math.max(...cells.map(f => f.eddie.h));
  const png = await sharp(packed.data, { raw: { width: packed.width, height: packed.height, channels: 4 } })
    .png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toBuffer();
  const decoded = PNG.sync.read(png);
  if (decoded.width !== packed.width || decoded.height !== packed.height || !decoded.data.equals(packed.data))
    throw new Error('Lossless pixel verification failed for ' + type);
  const file = path.join(outputDir, type + '.png');
  fs.writeFileSync(file, png);
  return { definition: { src: 'assets/companions/ward-v6/' + type + '.png', targetHeight: 256, referenceHeight,
    fps: 2.5, aiSide: 'left', frames, phaseMap: phaseMap(type) },
    report: { type, frames: cells.length, width: packed.width, height: packed.height, referenceHeight, bytes: png.length, baseline: above,
      sha256: crypto.createHash('sha256').update(png).digest('hex') } };
}

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });
  const grouped = new Map(), sourceReports = [], missing = [];
  for (const source of SOURCES) {
    const file = path.join(sourceDir, source.file);
    if (!fs.existsSync(file)) { missing.push(source.name); continue; }
    const image = PNG.sync.read(fs.readFileSync(file));
    const xCuts = source.xCuts || gutterCuts(image, 'x'), yCuts = source.yCuts || gutterCuts(image, 'y');
    if (xCuts[4] !== image.width || yCuts[4] !== image.height) throw new Error('Source dimensions changed: ' + source.name);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const type = source.rows[row];
      if (!grouped.has(type)) grouped.set(type, []);
      grouped.get(type).push(extract(source.name, image, row, col, xCuts, yCuts));
    }
    sourceReports.push({ source: source.name, width: image.width, height: image.height, xCuts, yCuts });
  }
  if (missing.length && !partial) throw new Error('Missing source sheets: ' + missing.join(', '));
  const manifest = {}, reports = [];
  for (const [type, cells] of grouped) { const result = await packType(type, cells); manifest[type] = result.definition; reports.push(result.report); }
  const sourceCells = Object.values(manifest).flatMap(def => def.frames.map(frame => frame.sourceCell));
  if (new Set(sourceCells).size !== sourceCells.length) throw new Error('A generated source cell was reused.');
  if (!partial && (reports.length !== 32 || sourceCells.length !== 144)) throw new Error('Expected 32 complete contact types and 144 distinct source frames.');
  fs.writeFileSync(manifestPath, '/* Complete generated pair frames, mechanically cropped and baseline-aligned.\n' +
    '   Pixel art is unchanged; each source cell appears exactly once. Generated by tools/pack-ward-sprites.cjs. */\n' +
    '(function(){\n\'use strict\';\nwindow.CityWardSpriteFrames=' + JSON.stringify(manifest, null, 1) + ';\n})();\n');
  process.stdout.write(JSON.stringify({ sources: sourceReports, types: reports.length, frames: reports.reduce((n, r) => n + r.frames, 0),
    bytes: reports.reduce((n, r) => n + r.bytes, 0), missing, reports }, null, 2) + '\n');
}
main().catch(error => { process.stderr.write(error.stack + '\n'); process.exitCode = 1; });
