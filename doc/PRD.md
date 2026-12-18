# Exhibit — Product Requirements Document

**Version:** 1.1 | **Date:** 18 December 2026 | **Status:** Proposed MVP baseline for owner approval

**Category:** Personal Expression, AWS Amplify Your Ideas. **Working name:** Exhibit. Heirloom is a family-history use case, not a separate application.

## 1. Product definition

Exhibit is a no-code builder for immersive, interactive digital exhibitions. A creator chooses a furnished base environment, replaces sample content with their own, adds or rearranges supported interactive objects, personalizes the atmosphere, directs the visitor experience and publishes a shareable exhibition. A visitor experiences a collection through spatial navigation and object-specific interactions rather than a conventional feed or slideshow.

A music collection becomes a listening room; meaningful messages become envelopes that can be opened; Thanksgiving photographs become a family memory room; an artist's work becomes a walkable or circular gallery. Each has its own visual identity and interactive vocabulary. A room is not merely a generic gallery with different pictures.

### Problem and audience

Existing sharing workflows often flatten meaningful collections into lists, folders, feeds or static portfolios. Creating a bespoke interactive world ordinarily requires design and development skills. Exhibit lowers that barrier while preserving the creator's control over presentation, sequence and mood.

Primary audience: independent artists and photographers, music enthusiasts, people preserving personal relationships and memories, families and hobbyist curators. Secondary audience: visitors receiving a shared link. No assumption that museums or institutions are customers.

### Principles

- The creator directs both **what is shown and how it is experienced**.
- Deterministic environments and animations; no generative AI dependency for visual integrity.
- Furnished, editable templates; meaningful customization without unrestricted modelling.
- Object interactions should feel specific to the object, not identical generic modals.
- Immersive but usable on desktop and mobile; an accessible non-3D reading path is mandatory.
- No account required for published public/unlisted visitors. Creator authentication protects drafts.

## 2. Scope and priorities

P0 is required for a complete hackathon submission. P1 is stretch, only after all P0 gates pass. P2 is explicitly out of scope.

| Capability | Priority |
|---|---|
| Creator sign-in, dashboard, draft CRUD | P0 |
| Four differentiated furnished templates, one coherent art direction | P0 |
| Template preview and creation wizard | P0 |
| Editable slots, content, order, bounded scale/frame/style | P0 |
| Live wall colour, floor/material, lighting intensity/temperature, supported decor | P0 |
| Six interactive asset types with reusable interaction components | P0 |
| Guided camera navigation, centre-based 360 viewing, interactive tabletop | P0 |
| Motion presets, manual progression, visitor reduced-motion/mute | P0 |
| Images, text, permitted audio, alt text, captions/transcripts | P0 |
| Save/reopen drafts, preview, publish/re-publish, unpublish, share URL | P0 |
| Public/unlisted visibility; drafts owner-only | P0 |
| Two additional templates: separate rotunda and chronological corridor | P1 |
| Video exhibit, additional objects (postcard, cassette, memory box, TV, notebook, jukebox), narration automation | P1 |
| Free roaming, automatic cinematic tours, per-object lighting, extra ambient effects | P1 |
| Authenticated private invite-only viewing, collaborative contributions | P1 |
| Sims-style avatars, multiplayer worlds, physics, unrestricted 3D scene editor, arbitrary uploaded GLB, AI scene generation, marketplace, payments | P2 |

Scope clarification: earlier brainstorming included 12–15 assets, free exploration, collaboration and private exhibitions. To avoid overcommitment, this baseline sets six required asset types and moves the rest to P1. Public/unlisted is not private access. Owner may approve additions after the core works.

## 3. Template catalogue

| ID / category | Environment | Default viewing | Starter content and signature interaction |
|---|---|---|---|
| `gallery` / Art & photography | Contemporary room, framed works, track lighting, bench; optional circular arrangement using same frame components | Guided; 360 variant | Three paintings or photographs; approach, inspect and zoom |
| `listening-room` / Music | Warm retro room, record shelf, turntable, posters, furniture | Guided object viewpoints | Album sleeves, records, audio; select record, slide from sleeve, spin and play permitted audio |
| `letterbox` / Letters & messages | Intimate tabletop, paper, envelopes, decorative objects | Tabletop | Three sealed envelopes; open flap, unfold and read; handwritten-style option with readable text alternative |
| `memory-room` / Family & memories | Cozy living room, picture frames, photo album, warm lighting | Guided object viewpoints | Thanksgiving photographs, album pages, optional recorded memories; turn pages and inspect photos |

Six P0 asset types: framed artwork/photo, album sleeve/record, turntable listening station, envelope/letter, photo album, text/story plaque (may carry accessible narration). Decorative props need not be interactive. Category recommends templates but does not permanently bind the content: compatible assets can be reused across templates. Each template has named slots with type compatibility and a maximum of 12 interactive objects (proposed budget, tune after prototype). Provide sample content clearly marked replaceable and cleared/confirmed at publishing.

## 4. Creator journey

1. Landing page: understand concept through actual demo exhibitions; CTA to create, or browse curated demo links. No fake statistics or claims.
2. Sign in/sign up; return to intended creation route. Dashboard lists own drafts/published exhibitions, with create, edit, preview, copy link, unpublish, delete. Empty state explains next action.
3. New exhibition wizard: title, optional description, category; choose a base template using actual renderer screenshots and preview. Start from sample content or empty compatible slots. Save a draft immediately.
4. Studio: central live scene, left panels for template/content/appearance/experience, selected object's properties, ordered object list. On mobile, use a compact preview and bottom sheet/tab controls rather than squeezing three desktop columns.
5. Add content: choose compatible asset type and vacant slot; upload image/audio or enter text; add title, description, alt text, optional story/transcript; replace sample artwork. Upload progress, retry and cancel. Never publish unauthorized songs or another person's private messages without permission.
6. Arrange: reorder guided stops independently of physical positions, swap compatible slots, remove objects, adjust permitted scale and frame finish. Invalid placement is prevented and explained. Template changes warn about incompatible items and preserve their content in an unplaced list until resolved.
7. Atmosphere: choose wall colour, supported floor/desk material, lighting warmth/intensity, frame/paper/envelope finish, optional ambient audio. Template-specific controls only; immediate preview. Reset to template defaults with confirmation.
8. Experience: choose supported navigation mode, stop order, motion intensity (minimal/subtle/immersive), transition preset (instant/smooth/cinematic-style easing); preview each object interaction. No custom scripting. Manual progression P0.
9. Save: autosave with explicit saving/saved/error indicators, retry and leave warning for unsaved changes. Undo/redo for editor config changes in P0 if feasible; otherwise reset and explicit save are sufficient. Reopen restores identical scene and content.
10. Preview: view as a visitor, hide editor panels, return without data loss. Validate required content and asset rights acknowledgement. Publish public/unlisted link; draft edits after publication do not affect published version until re-published. Copy link and open visitor route in a separate session. Unpublish removes public access. Delete is confirmed and cleans associated owned media according to technical policy.

## 5. Visitor journey

1. Open link without login. See title, creator display name (if supplied), description and an Enter exhibition button. Show progress while scene loads, retry on failure, and a list-view alternative. No automatic audio.
2. Enter scene at defined entry pose. Show concise navigation instructions and accessible Next/Previous/Overview controls. Camera moves to authored stops, not a simulated avatar. On touch, use tap and drag where applicable; no mandatory keyboard or pointer lock.
3. Guided mode: next/previous or select a visible exhibit; smoothly transition along approved camera waypoints. 360 mode: rotate from a central point; select surrounding artwork to focus, return to centre. Tabletop mode: click/tap an object; zoom or transition into its interaction.
4. Inspect objects using category-specific behavior: frame zoom + story; envelope opens and letter unfolds; record slides from sleeve and spins on playback; photo album pages turn; plaque reveals text/narration. Provide clear close/back, keyboard focus return, and no navigation trap. Stop/pause audio on exit or exhibit change. Captions and transcripts remain accessible.
5. Visitor overrides motion and audio regardless of curator preferences; reduced-motion setting defaults from OS. List view exposes all published content in curator order with equivalent reading/listening actions.
6. Finish or explore again, copy share link. No account, comments, likes or analytics dashboard in P0. Unpublished/not found route gives a neutral message; no private draft content or metadata leaks.

## 6. Functional acceptance criteria

| ID | Requirement / observable acceptance |
|---|---|
| F01 | Authenticated creator can create/edit own draft; unrelated account cannot read or write it. |
| F02 | All four templates have distinctive geometry/objects and working default camera or tabletop controls; no photographed gallery as primary room. |
| F03 | Uploaded content is mapped to appropriate objects; invalid type/size displays actionable error; missing media has fallback. |
| F04 | Appearance controls immediately change the rendered scene and survive reload. |
| F05 | Slots prevent overlaps/wall clipping within tested allowed bounds; guided order can be changed. |
| F06 | Each required interaction works with pointer, touch and accessible HTML controls. Letter text remains selectable/readable. Audio only starts from deliberate gesture. |
| F07 | Camera transitions are interruptible, resettable and reduced-motion compatible; no clipping along supported routes. |
| F08 | Preview and published visitor use the same scene engine and saved configuration. |
| F09 | Publishing creates validated immutable revision; unlisted/public link works logged out; unpublished links return not found; edits need republish. |
| F10 | Desktop and mobile editor/visitor flows work with clear loading, error and empty states; WebGL failure offers accessible list view. |
| F11 | One actual exhibition can be created, customized, saved, published and revisited end-to-end without mock backend. Four seeded demos use the same engine, not bespoke hardcoded experiences. |
| F12 | Media permissions acknowledgement and source/license tracking for bundled content; no publicly exposed private drafts. |

## 7. Visual and experience direction

Stylized realism: intentional materials, soft shadows, pleasing compositions, warm/cool presets, consistent scale and restrained interface overlays. Avoid default low-poly look, stock-photo backgrounds masquerading as real 3D, excessive visual noise, floating objects and unreadable controls. Art gallery and music/family rooms are actual 3D. Letterbox may be 2.5D/CSS or actual 3D tabletop; close-up interactions may be accessible DOM/CSS. All deterministic and reusable. No visual-quality promises before the Phase 1 prototype.

## 8. Success criteria and demonstration

- Creator completes first exhibition without coding; target usability test: under five minutes with prepared media, not a verified metric.
- Four seeded exhibitions demonstrate distinct interactions, two or more navigation styles and consistent editor behavior.
- Published link opens in incognito, mobile and desktop; assets and settings persist.
- Technical innovation: configuration-driven spatial rendering, compatible asset registry, composable object interactions, deterministic camera choreography, shared editor/viewer runtime and snapshot publishing.
- Craft: polished transitions, real customization, accessible interaction and reliable performance.

Demo (target 2:55): 0:00–0:15 show four real exhibitions; 0:15–0:35 pick Listening Room; 0:35–1:00 change appearance; 1:00–1:25 bind authorized audio and album art; 1:25–1:50 publish and play in logged-out viewer; 1:50–2:10 open letter and turn album page; 2:10–2:30 show art camera/360; 2:30–2:45 explain engine/AWS; 2:45–2:55 closing. No fabricated live operations. Capture genuine footage; trim wait time transparently.

## 9. Risks and unresolved decisions

Asset licensing/availability, mobile GPU performance, visual quality and camera feel need real tests. Music preview providers and private sharing are not assumed available; use creator-authorized audio and unlisted sharing for P0. No AI required inside the application. AWS service choices, cost and competition rules must be checked at implementation/submission. The exact asset selections, brand identity and final template aesthetics are owner review decisions. No prototype or assets have been built or acquired by this document.

## 10. Hackathon compliance and repository deliverables

These are delivery requirements, not additional product features. The competition baseline from the planning discussion is mandatory for this build; Phase 0 must check the current official rules and record the exact text, source URL and verification date in `AWS_COMPLIANCE.md`. Recheck before submission. If rules differ, flag the discrepancy to the owner before proceeding; do not silently relax requirements.

- Submit the original application with its source in a public GitHub repository, a README with reproducible setup/run instructions, and an OSI-approved license. MIT is the selected project-code license unless the owner directs otherwise. Preserve third-party licenses separately. Public visibility is required at submission; developing privately beforehand is an interpretation to verify, not an explicit permission.
- Install and actually use the official AWS Agent Toolkit Amplify skill during development. Capture evidence of both installation and use, including actual tasks assisted by the skill. This is a development requirement, not a requirement to add AI to Exhibit.
- Deploy the working application using AWS Amplify Hosting and satisfy applicable free-tier conditions. Document actual/estimated operating costs and any separately billed services; do not assume all services are free.
- Prepare a demo under three minutes and an AWS Builder Center article of at least 500 words including running costs, subject to current official rules. Verify all submission fields and links before the owner submits.
- Maintain `PROGRESS.md`, `ASSET_LICENSES.md` and `AWS_COMPLIANCE.md` from Phase 0, plus `README.md`, `LICENSE`, `.gitignore` and `.env.example`. No secrets or private user content in the public repository or evidence.

Official rules reference: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules

The rules baseline is carried forward from the prior research, not independently reverified by this revision. The agent must verify it before claiming compliance. Product scope and F01–F12 remain unchanged.
