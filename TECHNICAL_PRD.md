# Exhibit — Technical PRD

**Version:** 1.1 | **Companion:** PRD.md | **Status:** Implementation proposal; validate in Phase 0/1

## 1. Architecture and constraints

Single TypeScript web app; Next.js App Router, React, Tailwind. Client-only WebGL scenes loaded dynamically; standard semantic DOM for editor and accessible viewer. Shared renderer and registries consume versioned JSON, not separately authored pages per exhibition. No AI rendering, physics engine, avatar system or arbitrary scene scripting. Build actual 3D rooms and use 2D/DOM for close-up interactions where appropriate.

```text
Creator studio -> validated draft config -> publish operation -> immutable revision
       |                  |                         |                 |
       +-> shared SceneRuntime <- TemplateRegistry + AssetRegistry <- public viewer
                            |                                      |
                      interaction adapters                   safe published media
AWS: Auth -> owner access; Data/API -> drafts & revisions; S3 -> media; Hosting -> web
```

## 2. Dependencies and purpose

| Dependency / tool | Purpose | Decision |
|---|---|---|
| Node LTS, npm, Git | Runtime, package manager, version control | Required; lock exact compatible versions at setup |
| Next.js, React, TypeScript | Routing, rendering, types | Required; compatible stable versions |
| Tailwind CSS | Responsive editor UI | Required |
| `three`, `@react-three/fiber` | WebGL scene, geometry, materials, raycasts, camera | Required; match R3F major to React major |
| `@react-three/drei` | useGLTF, camera helpers, environment, loading | Required; use selected helpers only |
| `motion` | DOM transitions, object animation, reduced-motion; optional numeric tween driving camera refs | Required; one animation library by default |
| Three.js vector/quaternion interpolation | Camera path evaluation and interruptible motion | Required; use frame delta, not React state per frame |
| Zustand | Local editor config, selection, dirty state and undo if implemented | Proposed; keep server data out of global store |
| Zod | Versioned schema validation at client/server boundaries | Required |
| HTMLAudioElement / Web Audio | Deliberate playback, pause, volume | Required browser APIs; Howler.js only if multi-track/positional need emerges |
| CSS transforms | Envelope folds, record slide, page flips, focus transitions | Required where simpler than WebGL |
| Amplify AWS SDK/library + backend packages | Auth/Data/Storage deployment | Required; choose supported Amplify generation in Phase 0 |
| AWS SDK v3 (server only) | Scoped S3 copy/delete/signing, backend operations | As needed |
| Vitest, React Testing Library | Unit/component tests | Required |
| Playwright | End-to-end tests, screenshots, mobile emulation | Required |
| ESLint, TypeScript compiler | Lint/type gates | Required |
| Blender, glTF Transform CLI | Optional asset preparation, optimization | Install only if necessary; headless CLI preferred for remote agent |
| GSAP | Previously proposed camera animation | Deferred: verify current standard license applicability to a no-code builder before use; Motion/Three interpolation sufficient |
| Postprocessing libraries, Spotify SDK, AI SDKs, physics engines | Not required | Excluded unless approved |

No blind `latest` install; record tested versions in lockfile and note compatibility. No unnecessary second state manager, UI framework, engine or animation library. Review dependency licenses for public repository. Use the official AWS Agent Toolkit Amplify skill as a mandatory development dependency; follow section 10. Verify current official installation instructions and do not invent commands.

## 3. AWS design

Proposed baseline: Amplify Auth (Cognito), Amplify Data Gen 2 (AppSync/DynamoDB), Amplify Storage (S3), Amplify Hosting, and narrowly scoped Lambda operations for publish/read/unpublish/delete. Current documentation also advertises Gen 3 for new apps; Phase 0 must compare supported deployment and hackathon requirements, choose one, document it and avoid mixing generations. Gen 2 is the concrete baseline in this document, not a mandate to use outdated unsupported tooling. Use equivalent capabilities if an approved change is needed.

- Authenticated owner-scoped draft and media access. Never authorize all authenticated accounts to read all drafts. Derive owner identity from verified session, not request body.
- Public viewer reads only a published snapshot through a narrow server query or route; never expose a broad public model list or draft access. Rate-limit anonymous read path where possible, use non-enumerable random slug; unlisted means link-accessible, not secret/private. Public listing is optional, not P0.
- Store private originals under `drafts/{ownerId}/{exhibitionId}/{mediaId}`; publish copies only referenced authorized content to a revision-scoped private prefix, `published/{exhibitionId}/{revisionId}/{mediaId}`. Server grants short-lived signed reads after verifying current publication. No blanket public S3 access. Bundled demo assets are separate static public files. Bucket policy/CORS least privilege.
- Publication operation checks ownership, schema, compatible slots, rights acknowledgement, media ownership/type/availability and limits. Stage revision and copies; conditional update of active revision pointer only after successful copy. Use idempotency key and cleanup failed staged copies. Old revision is not served after republish. Unpublish clears active pointer; previously issued signed URLs may remain valid until expiry (target 5 min), browser copies cannot be revoked. Do not promise instantaneous media revocation. Avoid long-lived CDN cache for protected media; use no-store on published manifest or documented short TTL with invalidation.
- Delete draft/owned media safely; retain media referenced by active revision until unpublish/replacement; cleanup orphaned staging and old revisions with explicit retention policy. Proposed P0: delete obsolete copies after successful switch; scheduled cleanup optional, manual script acceptable with dry-run.
- No raw AWS secrets in repo/client. Generated public client config is not a credential. IAM least privilege. Sandbox AWS resources separate from deployed demo; explicit owner approval for real deployment/cost-incurring actions. Budget alerts, quota and service cost checks before deployment. Free-tier eligibility not guaranteed.

## 4. Proposed data contracts

Schema lives in `src/domain`; use Zod schemas as runtime source of truth and inferred TS types. Example contract (illustrative, refine without changing behavior):

```ts
type TemplateId = 'gallery' | 'listening-room' | 'letterbox' | 'memory-room';
type AssetType = 'frame' | 'record' | 'turntable' | 'envelope' | 'photo-album' | 'plaque';
type Navigation = 'guided' | 'orbit' | 'tabletop';
type Vec3 = [number, number, number];
type MediaRef = { id: string; kind: 'image' | 'audio'; alt?: string; transcript?: string };
type Content =
  | { type: 'frame'; image: MediaRef; story?: string }
  | { type: 'record'; cover: MediaRef; audio?: MediaRef; artist?: string; story?: string }
  | { type: 'turntable'; recordIds: string[] }
  | { type: 'envelope'; body: string; paper: string; handwriting: boolean }
  | { type: 'photo-album'; pages: { image: MediaRef; caption: string }[] }
  | { type: 'plaque'; body: string; audio?: MediaRef };
type ExhibitItem = { id: string; slotId: string; title: string; content: Content;
  style: { finish?: string; color?: string; scale?: number } };
type ExhibitionConfig = { schemaVersion: 1; templateId: TemplateId; title: string;
  description: string; category: 'art' | 'music' | 'letters' | 'family';
  atmosphere: { wallColor: string; materialId: string; intensity: number;
    warmth: 'warm' | 'neutral' | 'cool'; ambientAudio?: MediaRef };
  experience: { navigation: Navigation; motion: 'minimal' | 'subtle' | 'immersive';
    transition: 'instant' | 'smooth' | 'cinematic'; order: string[] };
  items: ExhibitItem[] };
```

`TemplateDefinition`: id, version, defaults, scene component, allowed navigation modes, slots with id/position/rotation/scale range/compatible asset types, camera poses, safe waypoint paths, thumbnail path, material and decor options. All locations in metres, Y up, consistent origin, normalized model scale. Asset definition contains type, model/geometry, supported content schema, style schema, render component, inspect component, interaction lifecycle and fallback accessible representation. Keep registry typed and exhaustive.

Data entities:
- Exhibition: id, ownerId, draftConfig (JSON), draftVersion, createdAt/updatedAt, status, slug, activeRevisionId nullable; optimistic version check on save.
- Revision: id, exhibitionId, templateVersion, frozen validated config, manifest of copied media, publishedAt, visibility public/unlisted. Server-write only.
- Media: id, ownerId, exhibitionId, kind, storageKey, contentType, byteSize, status, rights acknowledgement, timestamps. No raw signed URL stored in config.
- Profile: ownerId, optional display name. No social graph.

Validate UUIDs, color hex, finite numeric bounds, text length, distinct slot/item IDs, known registry ids, referenced media and record IDs, order permutation and template compatibility. Sanitize or render text as text, no arbitrary HTML. Schema migration functions must be explicit. Preserve old template versions needed for active revisions. Suggested limits: 12 items/template, 12 album pages, title 100 chars, description 500, letter/story 10k, image 10 MB, audio 15 MB/60s target, 100 MB per exhibition. Limits are proposed and require actual browser/cloud testing; enforce server side, including media metadata where practical.

## 5. Routes and code layout

```text
src/app/                      # landing, sign-in, dashboard, new, studio/[id], e/[slug]
src/domain/                   # schemas, types, validation, migrations
src/templates/                # definitions + room components (four)
src/assets/                   # registry, interactive objects and fallback renderers
src/scene/                    # Canvas, lighting, materials, camera, scene runtime
src/interactions/             # frame, record, letter, album, plaque controls
src/editor/                   # store, panels, preview, autosave, media uploader
src/viewer/                   # entry, navigation, accessible list, audio/motion settings
src/services/                 # repository interfaces, local fixture adapter, AWS adapter
amplify/                      # chosen AWS backend definitions and handlers
public/assets/                # vetted bundled models/textures/demo media
 tests/                       # unit, component, integration, E2E (no leading space in actual path)
```

Local fixture adapter only in Phase 1–4 development; real AWS persistence mandatory in final P0. No silent fallback to local storage when cloud fails. Scene components never call database or storage directly; resolve media in boundary adapter, handle expired signed URLs and missing media gracefully.

## 6. Asset acquisition manifest (planned, not acquired)

Use procedural geometry for rooms, frames, shelves, envelope/paper and simple discs whenever sufficient. Import vetted GLB furniture and detailed props. Prefer CC0/compatible licenses; public repo and user-facing builder must permit redistribution and derivative use. No ripping marketplace previews, no downloaded commercial music, no hotlinking. Candidate sources below are libraries to investigate, not confirmed exact files.

| Asset ID / required | Template | Intended source / approach | Interaction |
|---|---|---|---|
| room walls/floor/ceiling, track lights, circular wall | Gallery | Three BoxGeometry/planes/segments | Dynamic materials, spotlights |
| frame + mat + plaque | Gallery, family, music | Procedural mesh/DOM, user image texture | Focus/zoom, text |
| bench | Gallery | Poly Haven or procedural | Decorative |
| oak, concrete, plaster, marble textures | All applicable rooms | Poly Haven / ambientCG CC0 candidates | Material preset |
| HDRI neutral studio / indoor | 3D rooms | Poly Haven, optional low-res | Environment lighting |
| room shell, rug, shelf, chair, table, posters | Music | Procedural shell; vetted Poly Haven/Quaternius furniture; procedural posters | Decorative |
| album sleeve, vinyl disc | Music | Procedural geometry, cover texture, original label | Slide, inspect, spin |
| turntable | Music | Procedural base/platter/arm or licensed separable GLB | Play/pause, arm motion |
| desktop, paper, envelopes, seal, flowers | Letters | CSS/Three procedural; optional vetted props | Open flap, unfold, read |
| sofa, side table, picture wall, lamp | Family | Procedural shell; vetted furniture models | Decorative |
| photo album, pages | Family | CSS/mesh book cover; DOM pages | Turn pages, zoom |
| demo art/photos | All | Original or explicitly licensed public-domain/CC0 files; owner-supplied with consent | Content |
| demo letter text | Letters | Original fictional sample text | Content |
| demo audio | Music/family | Original or verified redistribution-permitted recording; no commercial song assumption | Playback |
| handwriting/display fonts | Letters/studio | System fonts initially; vetted OFL font if needed | Readable plain-text fallback |

Candidate asset libraries: https://polyhaven.com/ ; https://ambientcg.com/ ; https://quaternius.com/ ; https://sketchfab.com/ (individual license review, optional only). Record every actual file in `ASSET_LICENSES.md` (an optional machine-readable inventory may supplement, not replace, this ledger) with asset ID, path, exact original URL, author, license URL/text, attribution, redistribution permission, modification notes, size, acquisition date. Do not mark acquired until downloaded, inspected and licensed. If a record player model lacks movable parts, implement simple procedural parts instead of relying on mesh surgery. No asset acquisition requiring payment or account without owner approval.

## 7. Rendering and interactions

- Canvas client boundary, loading suspense and error boundary, no SSR WebGL. Use real geometry, texture maps, MeshStandardMaterial, selected shadows and bounded exposure. Use texture color-space correctly; share geometries/materials when immutable, clone per-instance mutable materials. Use physically plausible lighting and one coherent art direction. Dynamic material controls affect only specified meshes.
- Camera: pose = position + target + FOV; guided waypoints predefined per template. Use time-based interpolation and quaternion/look-at; prevent camera crossing solid geometry by authored path, no full collision engine. Orbit is constrained around centre, not avatar. Tabletop uses fixed camera and focus transforms. Cancel current tween on new navigation/unmount; lock interactions during short transitions or handle interruption explicitly.
- Interactions use `idle -> focused -> inspecting -> closing -> idle`, with optional audio playing substate. Pointer raycast and keyboard HTML buttons call same commands. Focus management and escape close. One active audio source; pause on close/navigation/visibility loss. No autoplay. Record spin only while audio is playing; no fabricated play indicator. Envelope flap and paper animate deterministically; album uses page index and bounded next/previous; frames show high-resolution image and text. Accessible list uses same content, no canvas-only text.
- Editor and visitor share scene engine; editor overlays are excluded from visitor. Local state stores selection and unsaved config only. Debounced autosave with optimistic version and stale-response protection, explicit save/retry. No network writes on every slider frame.

## 8. Performance, security, accessibility, tests

Provisional budgets: <=5 MB compressed initial room model/textures excluding user media; <=12 MB initial exhibition download including thumbnails (audio lazy); 1K textures default, 2K focal exceptions; cap DPR ~1.5 mobile, adaptive quality, no heavy postprocessing; target stable 30 FPS mobile / 60 FPS desktop on named test devices, not guaranteed. Use lazy model/texture loading, texture reuse, disposal, on-demand frame loop when idle, pause animation in background, optimize GLB with glTF Transform if needed. Measure transfer, memory trends, frame timing and load time on actual device or record emulation limitation. Provide list fallback for unavailable WebGL/context loss.

Security: verify ownership on every write/read; signed URLs with short expiry, restrict MIME and extension (JPEG/PNG/WebP, MP3/OGG as supported; reject SVG/HTML uploads); validate file signature/size at server or upload-finalization boundary; enforce quota; strip sensitive image metadata where practical, warn user about personal content; no public draft originals; never execute user-supplied scripts; escape text; test cross-account access and guessed IDs. Consider report/contact mechanism before wider public distribution; no public discovery feed in P0. Accessibility: keyboard, visible focus, semantic controls, alt text, transcripts, reduced motion, mute, contrast, mobile touch targets, list alternative.

Test matrix: schemas/slot compatibility/order/publish snapshots; editor save/reload and invalid uploads; camera cancellation/reduced motion; all six object interactions; audio gesture/error/exit; template switching; viewer incognito; cross-account read/write/media denial; unpublish and re-publish; mobile touch/list fallback; loading/error/empty states. Run lint/typecheck/unit/build and E2E; screenshots per template from actual app. No claims of tests passing without output.

## 9. Reference links and validation status

- R3F model loading: https://r3f.docs.pmnd.rs/tutorials/loading-models
- R3F performance: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Three.js: https://threejs.org/docs/ ; Drei: https://drei.docs.pmnd.rs/ ; Motion: https://motion.dev/docs/react
- Amplify Data: https://docs.amplify.aws/nextjs/build-a-backend/data/set-up-data/
- Amplify Storage authorization: https://docs.amplify.aws/nextjs/build-a-backend/storage/authorization/
- Amplify custom logic: https://docs.amplify.aws/react/build-a-backend/data/custom-business-logic/
- GSAP license (if reconsidered): https://gsap.com/standard-license
- Hackathon: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas

Documentation for R3F loading/performance and Amplify Data/Storage/custom operations checked during planning. Exact dependency versions, asset licenses, AWS generation/region/cost, deployment compatibility and browser performance remain implementation gates. No code execution or asset acquisition is represented as completed.

## 10. Development tooling, licensing and compliance evidence

### AWS Agent Toolkit / Amplify skill (mandatory)

This is agent tooling, separate from runtime SDKs. In Phase 0, retrieve the current official AWS installation instructions and supported Codex integration. Record the official URL, date, toolkit/skill version or commit, install command, environment and actual verification result. Install using the official supported method in the environment that will execute the AWS tasks. Confirm that Codex discovers and can read/invoke the skill in an actual task. Use it for a real Phase 0 Amplify architecture/hosting compatibility decision, and again for relevant backend, storage, authorization, deployment and troubleshooting work. Record task, skill guidance applied, changed files or decision, and verification evidence. Mere installation, adding a dependency, or pasting a skill name is not proof of usage.

Codex Cloud may have restricted network access, ephemeral setup or unsupported skill discovery. Check actual capabilities; configure approved environment setup if necessary, or ask the owner to move the AWS tasks to a supported local/Remote environment. Never pretend a skill is installed or used. Recheck discovery in new environments. Do not expose credentials or create paid resources to verify the skill. No Phase 0 approval while the mandatory tooling gate is unresolved unless the owner explicitly approves a limited non-AWS work exception; that exception does not satisfy competition compliance.

### Required repository records

| File | Required content and maintenance |
|---|---|
| `PROGRESS.md` | Current phase/status; task history, files, actual commands/results, visual evidence, blockers, decisions/approvals, commit references and next bounded task. Update each task; retain history. |
| `ASSET_LICENSES.md` | Canonical asset ledger: asset ID, path, source URL, author, license identifier and URL/text, attribution, redistribution and modification rights, acquisition date, modifications, size, and candidate/acquired/rejected status. Include fonts, textures, HDRIs, models, images, audio and demo content; note procedural/original assets. Update before adding assets to repo. |
| `AWS_COMPLIANCE.md` | Rules URL and verification date, requirement checklist, toolkit installation/discovery/use evidence, AWS architecture and region, services, deployment URL, cost assumptions/actual charges if available, free-tier checks, remaining submission requirements. Update after every AWS-related task and each phase gate. |
| `.env.example` | Variable names, safe placeholders and setup instructions; never actual credentials. |
| `README.md` | Setup/run/test commands, architecture, deployed URL when real, known limitations, and links to license/asset records. |
| `LICENSE` | MIT for original project code (owner-approved alternative must be OSI-approved); retain separate third-party notices and clarify that bundled assets retain their own terms. |
| `.gitignore` | Exclude secrets, local environment overrides, credentials, caches, build output and sensitive logs; keep `.env.example` tracked. |

Asset acceptance requires checking the actual license for redistribution in a public repository and reuse through a user-facing builder; a license to use an asset in a rendered game alone is not sufficient. Record restrictions and required notices, reject uncertain files until resolved, and do not commit restricted originals. User uploads are not automatically licensed under MIT and must not be committed to the source repository. Use authorized audio only; do not assume preview rights.

Evidence should be reproducible (commands/results, sanitized logs or screenshots, commit/path references) and distinguish planned, verified and blocked items. Keep sensitive evidence outside the public repo and reference only sanitized summaries. At release, inspect tracked files and history for secrets and unlicensed media; if exposed, report and rotate credentials rather than merely deleting the latest copy.
