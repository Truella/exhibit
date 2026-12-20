# Phase 0 | Repository and feasibility

2026-12-18 UTC • Base 998b26e • Owner approval pending

- Read all four v1.1 documents. Clean planning-only checkout on work. Preserve MIT and existing Node ignores. Scope limited to toolchain, feasibility and records.
- Investigated official sources. AWS toolkit GitHub reachable. Direct rules, AWS docs, pricing and Poly Haven checks returned proxy 403 twice. See AWS_COMPLIANCE.md and ASSET_LICENSES.md.
- AWS skill installed and discovered enabled by Codex. Applied Gen 3 guidance to Node, Next and build script selection. Rules and pricing checks remain open.
- Reviewed npm peer ranges and licenses. Selected TypeScript 5.9.3 because eslint-config-next 16.5.3 requires <6.1. Selected Node 24 to match the Gen 3 builder.
- Created App Router shell, strict TypeScript, Tailwind, ESLint, Vitest/Testing Library and Playwright configuration, tests and empty source boundaries. No product features.
- Reviewed Khronos metadata, recorded two CC0 candidates and one logo rejection in ASSET_LICENSES.md. No assets downloaded. Added safe environment example and ignore rules. git check-ignore confirmed local credentials, env overrides, build output, test results and dependencies are ignored.
- First npm install and ci completed with peer warnings for ESLint 10 against import, jsx-a11y and react plugins. Pinned compatible ESLint 9.39.5 (deprecated upstream, revisit as plugins update). Clean npm ci and npm ls --all passed. npm audit returned zero vulnerabilities. Reviewed lock licenses and confirmed MIT in webgl-constants/LICENSE where metadata was missing.
- Initial lint reported anonymous exports, then a generated file warning. Named config exports and scoped lint to source, tests and config files. Vitest component passed. Set module type explicitly for Vite. Next typegen added skipLibCheck by default. Explicitly disabled skipping and saw four Next URLPattern declaration errors in typecheck/build with TS 5.9.3. Investigating the newer compatible compiler.
- Upgraded TypeScript to 6.0.3 within Next lint peer bounds. Its DOM declarations resolve URLPattern. Kept strict mode and skipLibCheck false. Repeated the entire local sequence with the final lock.
- Applied the Amplify skill's local adapter check. Adapter treated --help as a directory and failed. Correct invocation passed and generated a local manifest. See AWS_COMPLIANCE.md.

## Gate | blocked, approval pending

|Final check|Actual outcome|
|---|---|
|npm ci --prefer-offline --no-fund --no-audit|495 packages installed. ESLint deprecation above.|
|npm ls --all and npm audit|Passed, zero reported vulnerabilities|
|npm run lint and npm run typecheck|Passed without lint warnings or compiler errors|
|npm test|1 component test passed|
|npm run build|Passed, static root and framework not-found route|
|PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run e2e|2 passed on system Chromium 156. Root returned 200, title and heading visible, grid CSS applied, no horizontal overflow.|
|Gen 3 adapter 1.1.0|Local packaging passed. No cloud deployment.|
|git diff --check|Passed|

Inspected ignored test-results/*/scaffold.png files (desktop 1280×720, Pixel 7 emulation 1082×2202 image pixels). Centered heading and phase marker fit both. Rerun build and e2e to regenerate. No interactions to record. No physical device, WebGL scene or F01–F12 claims.

Changed README.md, .gitignore, .env.example, .nvmrc, package.json and lock, tsconfig.json, ESLint/PostCSS/Vitest/Playwright configs, src/app, empty src boundaries, tests and the three Phase 0 ledgers. Dependency matrix in README. Existing MIT license and v1.1 documents unchanged. No commit, approval, scope expansion, deployment or visibility change.

**Next bounded task**: obtain official Builder Center rules and pricing access, record exact rules and dated verification, compare Gen 3 eligibility and costs, then return for owner review. No Phase 1 work authorized.

## Owner review update

The owner approved the Gen 3 architecture subject to compliance and pricing verification. This decision supersedes the proposed Gen 2 baseline for planning. Recorded the owner’s findings, source links, architecture implications and independent evidence in AWS_COMPLIANCE.md. Fresh Cloud requests returned CONNECT tunnel 403 for all three AWS sources. Only these two ledgers were edited. Phase 0 remains blocked. Next task is verifying the exact rules, qualifying plan and rates before returning for Phase 0 approval.

## Independent AWS source verification | 2026-12-18 UTC

Retried after the owner updated cloud internet access. Official rules, Amplify Gen 3 documentation and pricing all returned HTTP 200. Recorded the deadline, submission requirements, Gen 3 compatibility and published Basic allowances in AWS_COMPLIANCE.md. Phase 0 source verification is complete. Account-level plan, regional availability and actual operating costs remain future deployment checks. Phase 0 is ready for owner review.

## Phase 1 gallery | owner review pending

Owner authorized Phase 1 after the independent AWS source checks. Based this branch on merged main at 80b5026. Moved the three planning documents and three project ledgers into doc/ and updated entry point links. Built the local gallery with three original canvas paintings, framed WebGL geometry, a bench, track lights, guided stops, reduced motion, artwork inspection and a list view. The appearance form changes live materials and lighting and saves locally in the browser.

Lint, strict typecheck, one unit test and the production build passed. The first browser run used a locator that also matched Next.js's announcement region. Scoped the assertion to the gallery and verified desktop and Pixel 7 emulation. Captured rendered screenshots and interaction recordings with headless Chromium and Playwright FFmpeg. Browser resource timing after reload used cached responses and cannot establish a cold transfer budget. No physical-device FPS or exhaustive camera clipping measurements. Owner review of visual quality and camera feel is pending before Phase 2.

No AWS provisioning or later phase changes. Next task is owner review of the gallery.

## Phase 2 | shared engine and asset contract

Owner approved continuing after merging PR #2. Started from main at 2baeebf. The original gallery now reads three frame entries, slots, authored camera poses, order and appearance from a validated versioned configuration. Added typed content schemas for all six asset kinds, gallery slot and order validation, deterministic serialization and a local browser repository that migrates Phase 1 appearance. The gallery supports guided stops and bounded orbit. Tabletop defines the authored pose interface for a future template. Explicit inspection state and native dialog focus behavior back the list and scene controls. One audio controller owns player handoff, mute and cleanup. There are no audio sources in this gallery fixture.

No assets acquired or AWS work in this phase. Later asset interactions and tabletop rendering remain Phase 3 work.

Verification passed on the production build. ESLint, strict TypeScript, seven unit tests, and four Chromium tests across desktop and Pixel 7 emulation passed. The browser checks covered appearance reload, gallery navigation, inspection, focus return, list view, and a saved config with altered slot assignments and stop order. The slot-to-pose mapping was checked directly in the unit suite. Phase 2 is ready for owner review.

## Phase 3A | Listening Room ready for owner review

Started from merged main at 53d7899. Added /listening-room, two original playable records, sleeve reveal, a 3D turntable tied to actual playback, mute, guided views, list view and readable track notes. The gallery and Listening Room share the stage, camera animator and fallback boundary. Recorded the original geometry, graphics and synthesized tracks in the asset ledger. No AWS work or external media.

Lint, strict type checking, production build, seven unit tests and eight Chromium E2E tests passed. Desktop and Pixel 7 emulation verified record selection, actual playback, mute, switching records, route exit, rejected playback, and no horizontal overflow. Inspected desktop and mobile screenshots. Physical-device layout and speaker output remain untested. Next task is owner review before building Letterbox.

## Phase 3B | Letterbox ready for owner review

Started from merged main at ee177ae. Built /letterbox with three fictional notes in typed tabletop slots. Added animated flaps and paper unfolds, keyboard selection, native dialog reading, Escape and focus return, reduced-motion support, and visit-local changes to letter text, paper colour and handwriting. Updated the asset and AWS ledgers. No external assets, backend or AWS operations.

Inspected desktop and Pixel 7 emulation screenshots of the tabletop and captured open-letter views. Browser tests check distinct letters, 6,000-character custom text, style changes, reduced motion and focus return. Physical devices remain untested. Memory Room follows after this review checkpoint.

Lint, strict type checking, production build, seven unit tests and twelve Chromium tests passed. A parallel browser run encountered an ambiguous test locator and WebGL test timeouts. Scoped the locator to the textbox and reran the full suite serially.

## Phase 3C | Memory Room

Owner requested the next phase. Based this work on Letterbox commit 566f5d5 while PR #5 was open. Added the Memory Room route, historical Thanksgiving fixture, typed photo frames, shared frame geometry, upholstered sofa, side tables, lights, album and plaque. The four archival prints have captions and credits. The album supports bounded page turns and enlargement. List view supplies the same photographs, text and optional local English narration. Updated the asset and AWS ledgers.

The initial Drei import exposed incompatible loader declarations. Used Three.js RoundedBoxGeometry directly and retained strict library checks. The initial continuous render loop timed out during the desktop album sequence. On-demand rendering brought the same test to 6.3 seconds. Browser narration cancellation uses a simulated speech service. Physical-device testing and listening to a real device voice remain open.

Lint, strict type checking, production build, seven unit tests and all sixteen Chromium tests passed. Reviewed desktop and emulated Pixel 7 room and album screenshots. No AWS resources were provisioned. Awaiting owner review before Phase 3D.

## Phase 3D | Gallery and Phase 3 integration

The owner confirmed the 3B merge and requested all remaining Phase 3 work on phase-3/memory-room. Verified PR #5 merged into main at f54472d and draft PR #6 targets main. Kept the existing 3C commit and continued on that branch.

Added the circular arrangement with three physical bays, full rotation from the centre, short approaches, clickable frames, shared story plaques and zoom. Replaced the old limited orbit test with full-turn and centre-position assertions. Saved orbit configurations now open the circular arrangement. Added gallery photo support and removed a duplicate Memory Room link.

All four routes now pass typed fixture data through SceneRuntime. Removed hardcoded album links, page captions and room selections. Added typed inspection and rendering registries, turntable selection and on-demand scene updates. Updated the asset and AWS ledgers. See the [Phase 3 manifest](phase-3/README.md) for the interaction matrix and browser captures.

Lint, strict type checking, production build, 12 unit tests and 20 Chromium tests passed. Desktop and emulated Pixel 7 coverage includes full gallery rotation, frame zoom and opening a replacement photograph via its plaque. Speech cancellation used a test double. Real-device performance and audible narration remain unverified. No AWS resources provisioned. Awaiting visual approval before Phase 4.

## Phase 4 | Creator Studio

Started after owner approval from the merged Phase 3 tree, based on main at 9d18a96. One PR contains the dashboard and wizard, studio and placement, asset forms and media, and verification commits.

- Added browser-local drafts for all four templates, actual renderer thumbnails, sample or empty starts, titles and descriptions.
- Added slot swaps, guided order, unplaced objects, bounded frame scale, template-specific appearance controls, confirmed appearance reset, camera transition settings and the shared visitor preview.
- Added form controls for all six interactive asset types, rights acknowledgement, local media validation and IndexedDB storage. Draft save supports autosave, manual retry and an unsaved-change warning.
- Browser data stays in the current profile. There is no shared creator access or publishing in this phase. Frame scale is the available per-object size control. Editing history uses explicit save and appearance reset. Local file size checks enforce 10 MB for images and 15 MB for audio. Audio decode remains browser dependent.

Verification: lint, strict type checking, production build, 14 unit tests and 26 Playwright Chromium tests passed. The first template-switch browser run timed out while locating the select. Targeted the combobox by role and reran the full suite. A concurrent build hit Next's build lock and the sequential build passed. Reviewed desktop and Pixel 7 emulation captures. Browser tests verified invalid file rejection, image preview and reload, forbidden placement, unplaced objects, letter editing, and imported plaque audio playback and cleanup. Physical-device review remains open. Phase 4 is ready for owner review.

## Phase 5 | Interface checkpoint

Started from the merged Studio on main at 7b0850a after the owner authorized Phase 5. The build plan requires a configured, budget-approved AWS sandbox before cloud implementation. Implemented Gen 3-facing interfaces and validation for creator identity, optimistic draft mutations, staged media, published snapshots and version-checked publication. Shared the file limits and header validation with the local Studio, and added finalized media manifest checks and tests. The Studio still uses its existing browser-local adapter.

Cloud persistence, deployable migrations and routes, sign-in and public links remain pending authorized sandbox setup. See [AWS evidence](AWS_COMPLIANCE.md) and the [sandbox handoff](PHASE_5_SANDBOX.md).

At this checkpoint lint, strict type checking, production build, 18 unit tests and six Studio browser tests passed. Studio tests covered desktop Chromium and Pixel 7 emulation. AWS end-to-end, cross-account isolation and publishing checks await a live preview sandbox.

## Phase 5 | Cloud implementation awaiting sandbox

The owner confirmed no AWS resources existed and requested the code now and a setup list for later. Implemented the Gen 3 configuration and migration, creator session UI and private Studio mode, draft CRUD with expected-version saves, private versioned S3 uploads, transactional revision switching, public/unlisted visitor URLs, and unpublish and delete. Added a report of storage cleanup candidates for operator review. Cloud features are selectable with the preview configuration and do not fall back to browser storage upon cloud errors. Existing local Studio remains usable on Vercel without AWS configuration.

Validated the migration in an embedded PostgreSQL engine with seeded owner identities and a test auth.uid(). Verified grants, owner filtering and denial of anonymous drafts/media and authenticated revision reads. This verifies SQL behavior with the test auth function. Gen 3 auth schema, cloud grants, private S3 CORS and real publication still need preview acceptance.

Latest verification: lint, strict TypeScript, 18 unit tests, production build and 28 browser tests passed on desktop and Pixel 7 emulation. The browser suite tests local behavior and checks that cloud routes fail closed without a backend. Confirmed the Gen 3 adapter packaged the dynamic creator and visitor routes locally. An initial direct binary name was not available and the documented npx package invocation passed. AWS preview access and live acceptance are pending.

## Phase 5 | Studio recovery before sandbox acceptance

Based on the merged Phase 5 implementation at `79b9905`. Cloud Studio now pauses autosave when the server reports a draft version conflict. The creator can confirm a reload to discard unsaved edits. A failed reload preserves the edits, and a successful reload uses the current saved version for later edits. Upload controls keep the file available for retry after failure and clear it after success so a second click cannot upload the same file again.

Client regression tests exercise the conflict with mocked HTTP responses and the upload retry with a mocked media adapter. Lint, strict TypeScript and all 20 unit and component tests passed. The first typecheck caught unsupported test locator options and stale duplicate Next development types. Fixed the locators and moved the stale generated types to a temporary directory before rerunning. No assets were added.

Next task is live Phase 5 acceptance in the authorized AWS preview sandbox. See the [sandbox handoff](PHASE_5_SANDBOX.md) and [AWS compliance record](AWS_COMPLIANCE.md).
