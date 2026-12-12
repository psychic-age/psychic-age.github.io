# Eddie appearance revision

This revision changes Eddie's hair to the reviewed black-haired reference, adds subtle under-eye shadows, and cleans the cutout residue through full-sheet image edits. It preserves the existing poses, gaze, clothes, contact drawings, props, frame order and playback. It introduces no motions or scenes. Ai's original crown and all Omega assets remain at their established revision.

## Scope

The appearance registry covers 17 active source PNGs, each with sixteen complete drawings:

| Family | Sources | Authored cells | Existing content |
| --- | ---: | ---: | --- |
| Uploaded Eddie originals | 5 | 80 | Base poses, three daily sheets and transitions |
| Eddie native solo sheets | 2 | 32 | Eight solo actions |
| Ai/Eddie native paired sheets | 10 | 160 | Forty paired actions |
| Total | 17 | 272 | Existing actions only |

The original `ed_tidy_bed` row remains archived in its source but excluded by the ward player and scene catalogue. The corresponding runtime registration count remains 268 frames: 108 individual frames and 160 paired frames. `walk_cycle` remains registered; ordinary walking continues to select the existing base walking poses.

The registry records the exact 17 source IDs and their original paths. Inactive alternate original drawings are not appearance targets. The 21 uploaded PNGs, all prior generated PNGs and the three canonical ward manifests stay byte-identical. The baseline also fingerprints the existing Ai/Omega manifests and all 237 pre-existing companion PNGs. New images have separate filenames containing their own SHA256 prefix.

For later Eddie drawings, use the approved replacement of `eddie-base-da237f10` in this appearance registry as the hair/face reference. Its original source remains the motion and pose provenance. Ai continues to use its existing approved reference. A later motion addition should deliberately update this revision's baseline contract after review so it cannot silently bypass the fixed geometry checks.

## Geometry contract

The old source rectangles, frame indices, anatomical boxes, anchors, phase maps, frame rate and source scale are the baseline. Appearance registration does not call either older image indexer and does not infer new feet, body size or head positions from changed pixels.

`assets/companion-ward-eddie-appearance.js` loads after the three canonical ward metadata scripts. It updates only the affected clips' `src`, `sourceFile` and `sourceSha256`. The original Ai profile, native Ai solo profile and Omega metadata retain their original objects and sources. Runtime players need no appearance-specific drawing branch. Individual frames still draw one complete actor image; a paired frame still draws its complete two-person image once.

Original Eddie retains `sourceScale = 256 / 300`. Each native sheet retains its own previously approved fixed scale. No per-pose or per-frame scaling is introduced. The registry stores the original scale and a SHA256 of the entire locked motion metadata for every source.

A reviewed head outline can require a small crop expansion. The permitted exception expands a rectangle by at most eight source pixels per edge into verified clear space. It never shrinks the previous rectangle, changes the image, moves a foot, or rescales an actor. When the left/top origin changes by `dx`/`dy`, the tool adds those same offsets to the relative anchors, body boxes, head points, hand points and paired actor points. Their absolute PNG coordinates therefore remain exactly equal. The exception is recorded per `sourceFrame`, and opaque pixels shared with another frame's rectangle are rejected.

The first base-sheet exception is sleep frame 15: the crop's left edge moves from x941 to x938 and its width from 298 to 301; `anchorX` moves from 146 to 149. The extra three source columns contain the edited hair tip. All absolute anatomical coordinates and the source scale remain unchanged. The old source manifest itself is not edited.

## PNG and review checks

An incoming edit must retain the original 1254 × 1254 canvas and the same sixteen source cells. The tool decodes pixels for read-only inspection. It never encodes, recolors, masks, thresholds, resizes or composites a PNG.

The per-cell report records old/new visible bounds, the foot-band difference, high-alpha pixels outside the retained crop, low-alpha pixels outside the crop, approved neighboring-cell assignments, and any crop extension. Complete-frame checks use alpha greater than 128. This threshold is a diagnostic for visible silhouettes, not a claim that all low-alpha fringe pixels are retained or removed. The actual PNG alpha channel is kept as returned by image generation.

Each source's approval identifies the exact incoming SHA256 and records separate appearance, geometry and alpha review. Paired sheets additionally require review that Ai's appearance and action have been preserved. A whole-file hash proves source preservation; it does not by itself prove that the Ai region inside an edited paired sheet is unchanged. That comparison is part of the paired visual review.

The foot-band report is a local silhouette measurement, not a new anchor calculation. A one-source-pixel difference in drawn antialiasing or shoe silhouette does not alter the established source anchor. Actual room inspection checks entry, contact and exit behavior at the unchanged display scale.

The generated loader checks each old source SHA and the locked metadata fingerprint before applying any replacement. A stale or mismatched baseline disables the ward replacement catalogue instead of silently mixing incompatible motion metadata. Original Ai/Omega source objects remain intact even on this error path.

## Registration and reproducibility

The durable source/review record is `tools/ward-eddie-appearance-sources.json`. It includes both hashes, source dimensions, the fixed scale, baseline geometry hash, review notes and the complete read-only cell audit. The PNG directory is `assets/companions/ward-eddie-appearance/source/`.

Inspect a candidate without writing:

```sh
node tools/index-ward-eddie-appearance.cjs --inspect /path/edited.png \
  --target eddie-base-da237f10
```

An exact-candidate review JSON has this form. `cropExtensions` is omitted or empty unless a specific expansion was reviewed.

```json
{
  "sourceId": "eddie-base-da237f10",
  "sha256": "exact-64-character-edited-PNG-SHA256",
  "approvedBy": "/root",
  "appearanceApproved": true,
  "geometryApproved": true,
  "alphaApproved": true,
  "note": "Record the actual appearance and frame-completeness review.",
  "cropExtensions": {
    "15": { "x": 938, "y": 1073, "w": 301, "h": 174 }
  }
}
```

Paired reviews also set `aiPreservationReviewed: true` after comparing Ai in the original and edited sheets. The tool rejects approval for a different hash.

```sh
node tools/index-ward-eddie-appearance.cjs --register /path/edited.png \
  --target eddie-base-da237f10 --review-file /path/review.json
node tools/index-ward-eddie-appearance.cjs --seal
node tools/index-ward-eddie-appearance.cjs --check
```

`--seal` requires all 17 approved sources and 272 complete cells. It verifies every protected original file, every immutable edited PNG and every stored cell audit before marking the catalogue complete. Unregistered PNGs in the new source directory are rejected. `--check` performs the same verification without writing and also checks that the generated loader matches the registry.

The original indexers retain their own checks:

```sh
node tools/index-ward-originals.cjs --check
node tools/index-ward-native-motions.cjs --check
node --test tests/companion-ward-eddie-appearance.test.cjs
```

The HTML load uses `?v=13-eddie-appearance` for the new loader. Existing player scripts and their cache versions are unchanged.

## Accepted revision and limits

The accepted inventory contains 17 immutable edited PNGs totaling 30,871,213 bytes. All 272 authored cells passed the high-alpha completeness check; the existing runtime excludes the four `ed_tidy_bed` cells as before. The 249 protected files, including all 237 pre-existing companion PNGs, retain their baseline hashes.

Twenty-six frames across six sources have reviewed hair-only crop extensions. The other 246 rectangles are identical to their canonical metadata. All 272 frames retain their original absolute anatomical coordinates and source scale. The extensions are listed individually in the source registry.

The accepted transition sheet is its first appearance edit. Its drawn shoe edge differs from the original by at most three source pixels, while its metadata anchors and scale remain fixed. Review of actual sitting, standing and waking playback together with the corrected base found at most one additional screen pixel of adjacent-frame movement and no visible new foot sliding. A second attempted transition edit had larger body differences and was excluded.

Several first paired edits introduced unrequested ornaments above Ai's hair. Those candidates were excluded from the new source directory. The accepted replacements were checked against each paired original across all sixteen cells to confirm the unwanted additions were removed. Approval records distinguish that visual comparison from pixel identity; no claim is made that image-generated edits preserve every old pixel.

The five appearance-specific tests cover source substitution, untouched Ai/Omega objects, exact absolute-rig preservation through crop extensions, refusal of stale geometry, and exact-candidate approval. The companion regression run for this revision passed 141 tests with zero failures.
