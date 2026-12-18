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
