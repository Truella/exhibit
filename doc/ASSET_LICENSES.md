# Exhibit asset ledger

Phase 0 review, 2026-12-18 UTC. No assets acquired, committed or approved. All paths, acquisition dates, modifications and byte counts are N/A until acquisition. This ledger covers content separately from the MIT code license.

## Acquisition record

Before inclusion, create a row per file, inspect the actual download and license, retain required notices, and verify both public source redistribution and reuse by creators in the builder. Reject unclear rights. Update the row after optimization. Never commit user uploads or private material.

|Asset ID|Status|Repo path|Exact source URL|Author|License ID and URL or text|Attribution|Public redistribution and builder reuse|Modification rights|Acquired UTC|Changes|Bytes|
|---|---|---|---|---|---|---|---|---|---|---|---|
|music-chair|Candidate|N/A|[SheenChair.glb](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/SheenChair/glTF-Binary/SheenChair.glb)|[Wayfair, Eric Chadwick](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/SheenChair/README.md)|CC0-1.0 below|None required|Yes under CC0|Yes|N/A|None|N/A|
|family-lamp|Candidate|N/A|[Lantern.glb](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/Lantern/glTF-Binary/Lantern.glb)|[Microsoft, sbtron and Frank Galligan](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/Lantern/README.md)|CC0-1.0 below|None required|Yes under CC0|Yes|N/A|None|N/A|
|family-camera|Rejected|N/A|[AntiqueCamera.glb](https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/AntiqueCamera/glTF-Binary/AntiqueCamera.glb)|[UX3D, Maximillan Kamps](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/6927e3f720516e33929f0361d564a2c075f4b3d2/Models/AntiqueCamera/README.md)|CC0 plus separate logo terms|Unresolved|Logo clearance uncertain|Do not use|N/A|None|N/A|

Reviewed the linked Khronos README legal sections. [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode) permits copying, modification and redistribution without attribution. No copyright conflict identified for the first two candidates. Recheck embedded materials, marks and other rights before use. Keep provenance even for CC0. Check scale, texture sizes and fit against 5 MB initial room budget. Prefer procedural substitutes if uncertain.

## Planned original work and direction references

These are candidate design notes only. Favor real geometry, consistent metre scale, matte finishes and soft directional shadows. Use the chair fabric and lantern metal as material studies only. Owner review pending.

|IDs / room|Approach and reference|
|---|---|
|gallery-shell, bench, frame, plaque|White cube gallery, chalk walls, track spots and oak bench. Procedural walls, circular segments, ceiling, floor, lights, mats and reusable frames with DOM stories. Three original works to be authored.|
|music-shell, record, station|Walnut listening nook with amber side light. Procedural rug, shelf, table, chair, posters, sleeve, disc, label and separate platter and arm. Original cover and authorized original recording only.|
|letter-desk, envelope|Ivory stationery and wax seal against dark wood. CSS or mesh desk, flowers, paper, flap and fold. Original fictional letters, readable system fonts. No font files.|
|family-shell, album|Warm Thanksgiving living room with picture wall, sofa, side table and lamp. Procedural furniture and book cover, DOM pages, consent-cleared photos and narration with transcripts only.|
|shared-surfaces, light|Procedural oak, plaster, concrete and marble presets. Use authored lights first. No HDRI selected. Poly Haven texture and license checks blocked by proxy 403. Defer external maps until terms verified.|

Reject commercial tracks, marketplace previews, game-only redistribution terms and unknown sources. No hotlinks, purchases, generated artwork or unapproved downloads. Each original work also needs author and rights recorded before inclusion.

## Phase 1 gallery originals

The three paintings in src/templates/gallery.ts are original procedural compositions (Harbor Study, Ochre Noon, and Night Garden). Source and author: Exhibit project contributors, repository source at that path. Generated at runtime from canvas drawing commands. MIT project terms permit modification and redistribution. Retain the repository license. No acquisition or separate binary file. No third-party material.

## Phase 3A Listening Room

The two demo tracks, cover graphics, wall prints and room geometry are original procedural work authored for Exhibit, under the project MIT license. Sources live in src/templates/listening-room.ts and src/scene/listening-scene.tsx. Audio is synthesized locally as mono PCM when playback is requested. No imported media, external audio requests, or separate downloads are required. Keep this attribution with redistributed source.

## Phase 3B Letterbox

The fictional letters in src/templates/letterbox.ts and the CSS tabletop, envelopes, folds and stationery in src/viewer/letterbox.module.css are original Exhibit work under the repository MIT license. Typography uses system fonts. No third-party media files were acquired.

## Phase 3C | Thanksgiving photographs

Library of Congress, Prints and Photographs Division, FSA/OWI black-and-white photographs. U.S. federal work, public domain in the U.S. under [17 USC 105](https://www.copyright.gov/title17/92chap1.html#105). Each linked item states “No known restrictions.” Public repository redistribution, builder display and modifications permitted on this basis. Keep source credits. Candidate full JPEGs, no derivative edits.

- 8a41994v.jpg • Wolcott, Marion Post, 1910-1990 • [catalog](https://www.loc.gov/pictures/collection/fsa/item/2017755700/) • [source](https://cdn.loc.gov/service/pnp/fsa/8a41000/8a41900/8a41994v.jpg)
- 8c23094v.jpg • Lee, Russell, 1903-1986 • [catalog](https://www.loc.gov/pictures/collection/fsa/item/2017816462/) • [source](https://cdn.loc.gov/service/pnp/fsa/8c23000/8c23000/8c23094v.jpg)
- 8d10751v.jpg • Collins, Marjory, 1912-1985 • [catalog](https://www.loc.gov/pictures/collection/fsa/item/2017840715/) • [source](https://cdn.loc.gov/service/pnp/fsa/8d10000/8d10700/8d10751v.jpg)
- 8d10749v.jpg • Collins, Marjory, 1912-1985 • [catalog](https://www.loc.gov/pictures/collection/fsa/item/2017840713/) • [source](https://cdn.loc.gov/service/pnp/fsa/8d10000/8d10700/8d10749v.jpg)

Acquired and inspected 2026-12-18 UTC. Paths under public/assets/memory/ with unchanged filenames. 8a41994v.jpg 198278 bytes, 8c23094v.jpg 262719 bytes, 8d10751v.jpg 270093 bytes, 8d10749v.jpg 325715 bytes. Original procedural room, captions and story use project MIT terms. Optional narration uses a local device voice.

## Phase 3D | Gallery variant

Original procedural faceted gallery walls, floor inlays, lighting tracks, trim and shared plaque geometry in src/scene. MIT under the repository license. Reuses existing generated paintings and approved fixture content. No new external files or dependencies.

The review images in doc/phase-3 are Playwright screenshots of the application. Memory Room screenshots include the same Library of Congress photographs documented above. No additional third-party artwork was acquired.

## Phase 4 | Template picker images

The four WebP thumbnails under public/studio are resized captures from doc/phase-3. They reuse the original geometry and bundled artwork, including the previously credited Library of Congress photographs. No new third-party assets were acquired.

tests/fixtures/studio-tone.mp3 is a locally synthesized 440 Hz tone used to verify audio import. Generated with FFmpeg's sine source. Original test fixture under the repository license.
