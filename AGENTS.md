# Exhibit — Agent instructions

**Version:** 1.1 | **Date:** 18 December 2026

This file applies to the repository unless a more specific owner-approved instruction supersedes it. Keep it at the repository root for Codex to discover. The product is Exhibit, an immersive no-code exhibition builder in Personal Expression. Heirloom is a use case. Do not revive Parallel or invent another product.

## Read before implementation

1. `doc/PRD.md` — user-facing requirements, P0/P1/P2 scope and F01–F12 acceptance criteria.
2. `doc/TECHNICAL_PRD.md` — architecture, proposed dependencies, asset policy, security and validation gates.
3. `doc/BUILD_PLAN.md` — ordered tasks, phase boundaries and review gates.
4. `doc/PROGRESS.md`, `doc/ASSET_LICENSES.md` and `doc/AWS_COMPLIANCE.md` when present — actual progress, asset and compliance evidence. Create in Phase 0; these records are not yet completed implementation artifacts.

If documents conflict, explicit current owner instructions take precedence; PRD governs user-facing scope; technical PRD governs implementation; build plan governs sequence. Flag conflicts before expanding scope. Do not rewrite requirements to fit incomplete work. Record approved changes in status and affected docs.

## Non-negotiables

- Work on one requested phase/task at a time. Stop after each phase and require explicit owner approval before starting the next. Inspect existing files and git status first. Preserve unrelated work. No destructive git actions or unsolicited refactors.
- Four P0 templates: art gallery, listening room, letterbox and family memory room. They need differentiated environments and object-specific interactions; do not render the same generic room with swapped images. Use actual 3D geometry for gallery/music/family; letterbox may use 2.5D. No photo backdrop pretending to be editable 3D.
- Reuse typed template and asset registries, one configuration-driven renderer, shared camera/interaction logic and same editor/visitor runtime. No bespoke code per user's exhibition. Six required asset types as defined in PRD.
- Deterministic visual assets and animations. No generative AI, avatars, arbitrary 3D modelling, physics or unrelated features in P0. Do not add libraries without explaining need and checking compatibility/license.
- Slot-based placement with bounded options; do not implement unrestricted drag/drop. Prioritize polished signature interaction per category over asset quantity.
- Real creator flow and AWS-backed publishing in final P0. Local fixtures allowed for early phases only. No fake buttons, fake network success, hardcoded published output or silent persistence fallback. Published visitors need no login; draft data is owner-only. Unlisted is not private.
- Only authorized/redistributable assets and audio. Update `doc/ASSET_LICENSES.md` before adding any third-party asset; verify builder and public repository redistribution rights, preserve notices and reject uncertain assets. Record exact source/license for actual downloads; no search-result images or marketplace previews as production assets. No unapproved purchases, account creation or paid asset/API calls.
- Never expose secrets, weaken access rules, make bucket public, deploy paid resources or run destructive operations without explicit owner approval. Use sandbox/least privilege. Verify AWS requirements and permissions rather than guessing commands.
- Accessibility and mobile support are requirements: DOM equivalents, focus, keyboard/touch, mute, reduced-motion, list fallback. Audio is opt-in; record animation reflects actual playback.
- Visual quality: stylized realism, intentional lighting, texture and composition. Test real rendered results; do not assume correctness from code. Keep UI restrained, no generic filler marketing copy or invented statistics. Avoid em dashes in user-facing copy.

## Mandatory development governance

- Install, discover and actually use the official AWS Agent Toolkit Amplify skill in Phase 0 following verified official AWS instructions. Use it for real Amplify planning and relevant implementation/deployment tasks; record sanitized evidence in `doc/AWS_COMPLIANCE.md`. Reverify on new environments. No guessed commands, fabricated evidence or silent substitutes. If unavailable in Codex Cloud, report the exact blocker and seek an approved supported setup. No Phase 0 approval while blocked except an explicit limited non-AWS exception, which does not establish compliance.
- Create and maintain `doc/PROGRESS.md`, `doc/ASSET_LICENSES.md`, `doc/AWS_COMPLIANCE.md` as defined in technical PRD section 10. Update progress after every task, licensing before asset inclusion, and compliance after AWS tasks and at phase gates. Preserve history and record owner approvals. Do not create competing tracking files with old names.
- Preserve or create README, MIT LICENSE, `.gitignore` and safe `.env.example`. Keep source reproducible, third-party notices intact, and secrets/private content out of tracked files and logs. Never change repository visibility or deploy resources without owner approval. Before submission, verify current official rules and public repository, license, deployed app, video/article, costs and actual toolkit usage evidence.

## Remote/Codex workflow

For each task, read requested phase, identify acceptance gate, outline small change set, implement and run checks. Use browser tools/Playwright if available to inspect screenshots, capture interaction recordings and test desktop/mobile. If remote environment cannot render WebGL or access assets, record the limitation and provide reproducible commands or screenshots from available tests; do not claim real visual validation. Ask owner to review Phase 1 visual proof before building remaining templates. Keep changes reviewable, update `doc/PROGRESS.md` and relevant evidence ledgers, and stop at phase gate. Do not promise background work or future completion.

Use package scripts for lint/typecheck/test/build/e2e; create missing scripts in Phase 0. Record actual command outcomes including failures. No disabling tests, suppressing compiler errors, unsafe casts or broad authorization just to pass. Favor simple typed components and scoped changes. Use a lockfile. Document new environment requirements and asset attribution. No secrets in screenshots/logs.

## Completion report format

At the end of each task report: phase and status; implemented behavior; files changed; tests run/results; actual visual evidence (if applicable); remaining issues and decisions; progress/asset/compliance record updates; next single task. Do not mark a phase approved without owner approval where required. Do not claim deployed/submitted unless verified.

## Starting instruction

If repository is empty, start Phase 0 only. If Phase 0 is approved, start Phase 1 gallery vertical slice only. Do not scaffold all four templates, production backend or extra features in the first task. The purpose of the first proof is to establish genuine browser-rendered quality, camera navigation and customization before committing to the full build.
