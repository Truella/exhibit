# Exhibit — Phased Agent Build Plan

**Version:** 1.1 | **Date:** 18 December 2026 | **Companions:** PRD.md, TECHNICAL_PRD.md, AGENTS.md

## Operating model

Execute in order. Each phase is a bounded, separately reviewable task. Read all companion documents before editing. Inspect repository status and existing implementation; do not overwrite working code or change unrelated modules. The owner can request a particular phase; do not silently execute later phases. P0 must work end-to-end before P1. Do not confuse a mock or screenshot with an implemented feature.

At each phase: state goal, files likely touched, dependencies and acceptance gates; implement; run relevant checks; record actual outputs and screenshots; update `PROGRESS.md` with phase state, deviations, remaining defects, commit/reference if available, and next action. Update `ASSET_LICENSES.md` before incorporating assets and `AWS_COMPLIANCE.md` at each phase gate and after AWS work. Reverify skill discovery if the execution environment changes. Do not claim a test you did not run. Stop at every phase gate and obtain explicit owner approval before the next phase. If blocked by credentials, licensing, missing tooling or incompatible packages, explain the exact blocker and safe fallback; do not invent successful provisioning or bypass authorization. No paid resources or deployments without approval.

## Phase 0 — Repository and feasibility setup

**Goal:** establish reproducible tools and an asset acquisition plan; no feature development.

Tasks:
- Inspect repository, existing conventions and environment; if empty scaffold Next.js/TypeScript/Tailwind using npm and compatible stable versions. Choose Node LTS supported by chosen Next and AWS hosting; lock dependencies.
- Install minimum R3F/Drei/Three and validation/testing tools; verify compatible React/Next versions. Set up lint, typecheck, unit and build scripts. Establish `src/domain`, `src/templates`, `src/assets`, `src/scene`, `src/editor`, `src/viewer`, `src/services` boundaries.
- Verify current official competition rules and record exact requirements, official URLs and dates in `AWS_COMPLIANCE.md`. Install the official AWS Agent Toolkit Amplify skill using supported Codex instructions; verify actual discovery and use it for the Phase 0 Amplify architecture/hosting compatibility task. Record installation, discovery and usage evidence per technical PRD section 10. Verify supported Amplify generation, hosting compatibility, auth/storage needs and likely costs. Do not provision AWS yet. If network/tool support is blocked, record the blocker and request an approved setup or supported environment; never fake usage.
- Create `ASSET_LICENSES.md` with fields from technical PRD; inventory required assets, identify candidate exact downloadable files and license terms. Prefer procedural and CC0; record rejected assets and reasons. Confirm no redistribution conflict. Establish coherent visual direction references (not production assets).
- Create or update `PROGRESS.md`, `AWS_COMPLIANCE.md`, `.env.example` without secrets, README and local run instructions. Preserve existing MIT LICENSE and Node `.gitignore` or create them if missing; ensure original code and third-party asset licenses are clearly distinguished. Check ignored generated files and credentials.

**Gate:** clean install, lint/typecheck/build pass; dependency matrix and asset plan recorded; required records created; official rules verified; Amplify skill installed, discovered and demonstrably used on a real planning task. Report evidence and stop for owner approval. If tooling is blocked, Phase 0 remains blocked; an owner-approved limited non-AWS exception is not compliance. No subsequent phase without explicit approval.

## Phase 1 — Real 3D gallery vertical slice (critical go/no-go)

**Goal:** prove that the visual experience can look good without generated images or photographic room backgrounds.

Tasks:
- Implement gallery shell in real 3D: walls, floor, ceiling/track lights, bench, three framed original/licensed artwork textures. Use actual materials, bounded shadows, thoughtful scale and lighting. Add texture/HDRI only if it improves quality within budget.
- Implement minimal typed config, one template definition and frame slots. Use local fixtures, not backend. Create a renderer that can be reused in editor and visitor.
- Provide overview, next/previous, click/tap-to-focus, return and artwork inspection. Implement safe, interruptible camera path and reduced-motion mode. Add accessible HTML equivalent and list fallback.
- Add controls for wall colour, floor preset, lighting intensity/temperature and frame finish. Show real-time changes. Save/reload local JSON for this proof only.
- Run the app in a real browser; capture actual desktop/mobile screenshots and a short interaction recording if environment permits. Test camera clipping, resize, context errors and inspect quality at target size. Report actual FPS/transfer observations and device limitations.

**Do not build:** auth, dashboard, additional rooms, AI, avatars, full editor or cloud infrastructure.

**Gate:** real 3D geometry, three usable works, adjustable materials/light, camera transitions, inspection and reload work; no unresolved severe clipping or inaccessible controls. Owner reviews actual visual screenshots and interaction feel. If performance/quality is poor, iterate only on gallery; no later template until approved. A 2D perspective sketch does not satisfy this gate.

## Phase 2 — Generalize the engine and asset contract

**Goal:** extract reusable behavior from the successful prototype, not create a second rendering engine.

Tasks:
- Implement Zod schemas, typed template/asset registries, slot definitions, camera stops, material presets, config migrations and scene runtime.
- Implement guided, centre-based orbit and tabletop navigation interfaces. Gallery uses guided and orbit; orbit arrangement can be a variant of gallery. Safe paths and accessible controls share command layer.
- Add interaction lifecycle, central active audio controller, focus management, reduced-motion policy, content renderer and list fallback.
- Separate local repository interface from UI and renderer. Implement deterministic config serialization and validation; no signed URLs or runtime objects in saved config.
- Add schema, registry, slot compatibility, order, camera transition and reduced-motion tests.

**Gate:** original gallery still works from config; changing slot/order/config produces expected result; tests cover invalid config and navigation cancellation. No duplicated renderer or per-user code generation.

## Phase 3 — Signature interactive assets and four templates

**Goal:** deliver distinct finished experiences using the shared engine. Build one at a time, review screenshots and behavior before moving to the next.

### 3A — Listening Room
- Build warm retro 3D room, shelf, posters, table and turntable; import only vetted assets and record licenses. Procedural platter/arm/sleeve if model is unsuitable.
- Implement record/cover selection, sleeve reveal, playback control and disc rotation tied to actual audio state. Show track title and creator story. Use authorized demo audio only; audio errors offer retry or text fallback. Stop on leaving. No Spotify integration assumed.
- Test multiple records, mute, playback rejection and responsive controls.

### 3B — Letterbox
- Build intimate tabletop scene (3D or 2.5D), envelopes, paper, seal and decorative props. Use template-specific materials and styling.
- Implement opening flap, unfolding paper, closing and readable/keyboard-accessible letter view. Custom text, paper colour and handwriting-style option. Use original fictional sample letters.
- Test long text, multiple envelopes, reduced-motion and focus restoration.

### 3C — Memory Room
- Build warm 3D room with sofa/side table, framed photos and album. Reuse frames and plaque; no need for interactive furniture.
- Implement album page transitions, captions, inspection and optional narration via plaque. Use authorized sample photos; design a Thanksgiving-through-the-years demo.
- Test first/last pages, missing photo, portrait/landscape image, playback cleanup and list fallback.

### 3D — Gallery completion
- Refine existing gallery and add circular arrangement option with centre orbit and clickable stops. Reuse frames and plaques. No separate rotunda template needed for P0.
- Ensure all six P0 asset types (frame, record, turntable, envelope, album, plaque) have registry entries and tested render/inspect behavior.

**Gate:** four visually distinct templates open through same runtime; all signature interactions work, real screenshots and manifest provided, no duplicated hardcoded visitor application. Each template can render arbitrary compatible fixture content; sample data is not the implementation. Owner reviews visual direction before editor phase.

## Phase 4 — Creator studio and local end-to-end workflow

**Goal:** turn template demos into a genuine no-code creator tool.

Tasks:
- Implement dashboard shell, creation wizard, category/template selection using actual screenshot previews, title/description and initial draft creation via local adapter.
- Studio: preview, selected item properties, template/content/appearance/experience panels, ordered list; mobile tabs/bottom sheet. Accessible controls and responsive layout.
- Content forms for all P0 types; local image/audio preview, validation, upload adapter interface, text/alt/transcript editing and rights acknowledgement. Keep content editable and preserve incompatible items when switching template.
- Add/replace/remove compatible objects, reorder guided stops, swap slots, bounded scale/frame/paper finish and immediate appearance changes. Provide reset with confirmation, dirty/save state, local autosave and explicit retry. Undo/redo if feasible, otherwise reset + explicit save.
- Preview mode uses actual visitor runtime. Add loading, empty, invalid placement and error states. Validate serialization and reload; local persistence is developmental, not final.

**Gate:** create any of four exhibitions from base template, replace sample content, change atmosphere/navigation and preview; local reload reproduces config. No backend claims yet. Tests cover invalid slot, unsaved edits and preview parity. Owner reviews editor usability and scope.

## Phase 5 — AWS persistence, identity and publishing

**Goal:** replace local development adapter with secure real cloud functionality.

Prerequisite: owner approval, AWS sandbox account/region/permissions, budget checks, current hackathon tooling instructions. If missing, stop at interface implementation and list exact credentials/actions required. Do not ask owner to paste secrets into chat or commit them.

Tasks:
- Confirm the official Amplify skill is available in this execution environment and use it for relevant implementation tasks; record actual guidance, changes and verification in `AWS_COMPLIANCE.md`. If unavailable, stop AWS implementation and report the blocker.
- Configure selected Amplify generation with Auth, Data, Storage, Hosting-compatible setup. Add owner-scoped records and private media paths; define server-side publish/read/unpublish handlers.
- Implement creator sign-in, sign-up/sign-out, protected dashboard and session recovery. Connect draft CRUD and optimistic autosave; no silent local fallback.
- Implement upload progress, cancellation, retry and finalize with server ownership/content checks, size and count limits. Record media IDs, not signed URLs.
- Implement publish validation, immutable revision, safe published copies, conditional active pointer update, public/unlisted slug, narrow anonymous read, short-lived media access and cleanup. Republish leaves original visible until new revision committed. Unpublish clears pointer; explain signed URL expiry. Delete safely.
- Visitor link opens logged out. Test separate creator accounts and rejected draft/media access, invalid uploads, failed publishing, republish/unpublish and direct link reload. Ensure no secrets and no public broad read API.

**Gate:** real AWS-backed flow passes in authorized sandbox: sign in, create, upload, edit, reload, publish, view incognito, edit without changing active publication, republish, unpublish. Cross-account and anonymous access tests pass. Document provisioned resources/cost assumptions. Owner approves production deployment separately.

## Phase 6 — Visitor experience, polish and quality gates

**Goal:** make complete experience reliable across devices.

Tasks:
- Refine entry screen, loading progress, camera instructions, previous/next/overview, accessible list, focus return, keyboard/touch, mute, reduced-motion. Ensure no forced audio, no camera trap, no dead controls.
- Optimize models/textures, lazy load focal media, reuse resources, dispose on template/unmount, cap device pixel ratio/adapt quality and avoid heavy effects. Measure against technical PRD budgets on named test setup; record actual observations and limitations. Test Safari/mobile where available; emulation isn't physical GPU validation.
- Improve visual hierarchy, lighting/materials, scene compositions, object motion and editor layout. Avoid introducing scope during polish.
- Run unit/component/E2E checks, lint, typecheck, production build. Test error paths, failed media, WebGL disabled, long content, navigation interruption, upload retry and publish conflict. Fix blocking issues, list known non-blockers.

**Gate:** P0 acceptance F01–F12 traceable to passing tests or documented manual checks; four polished real scenes, no severe visual/security/usability failures. Owner review. Do not proceed to optional features if core is incomplete.

## Phase 7 — Deployment and hackathon submission

**Goal:** deliver a reproducible deployed product and authentic demonstration.

Tasks:
- Reverify official submission rules, eligibility, deadline/timezone, public GitHub repository, original source, README, OSI-approved license, Amplify free-tier deployment, AWS Agent Toolkit/Amplify skill installation and actual usage, demo under three minutes, Builder Center article of at least 500 words and cost disclosure. Record evidence and discrepancies in `AWS_COMPLIANCE.md`; use the skill for relevant deployment tasks. Confirm public visibility with owner approval and audit licenses, secrets and private media before making public.
- With approval deploy using Amplify Hosting, run smoke tests on deployed URL in logged-out and authenticated sessions. Confirm no private media leaks, configure budget alerts and document cleanup. Record actual service region, resource footprint and cost estimation inputs; distinguish free-tier/credits from actual charges.
- Seed four demo exhibitions using same supported config and engine, original/cleared content, real interactions. Provide a no-login visitor demo and clear creator entry; no shared admin credentials in public docs.
- README: product, setup, environment variables, architecture, tests, actual deployment, limitations, `ASSET_LICENSES.md`, `AWS_COMPLIANCE.md`, license. Include actual screenshots and technical walkthrough. Prepare article and demo script from PRD. Record actual product footage, not simulated production outputs.
- Demo focus: four exhibits in first 15 seconds, create and customize Listening Room, bind audio, publish, visit link, show letter/album/art interactions, explain shared engine/AWS. Keep video below verified rule duration.

**Gate:** deployed link, repository, required documentation, actual video, verified article/entry requirements, public repository, license/asset audit, actual skill installation and usage evidence, and cost explanation ready. Owner makes final submission and verifies all external links. Never claim upload/submission succeeded without confirmation.

## Phase 8 — Optional expansion (only with explicit owner approval)

One at a time: corridor or separate rotunda template; postcards/cassettes/memory boxes; video; authenticated private sharing or collaborative contributions; free roaming or automatic tours. Each needs updated scope, security/accessibility tests, budget and asset review. No avatars or unrestricted scene editor in hackathon scope.

## Scope reduction order if time is constrained

1. Eliminate P1 entirely. 2. Reduce decorative props and material variations. 3. Use procedural models for complex objects while preserving signature interaction. 4. Reduce number of sample items per template. 5. Simplify editor undo and motion presets. 6. If four templates cannot be delivered, ask owner to explicitly approve reduction; do not silently cut a category. Never sacrifice core publish flow, owner authorization, accessible fallback, or truthfulness of demo.

## Phase tracking template (copy to PROGRESS.md)

```md
Current phase:
Status: not started / in progress / blocked / ready for review / approved
Implemented:
Files changed:
Commands and actual results:
Evidence (screenshots, recordings, URLs):
Acceptance criteria checked:
Known issues / blockers:
Scope or dependency changes (approval):
Asset ledger updated (yes/no/not applicable):
AWS compliance evidence updated (yes/no/not applicable):
Owner approval (pending/approved, reference):
Next bounded task:
```
