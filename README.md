# Exhibit

A no-code immersive exhibition builder in development. Phase 0 serves a static development marker at the root. There are no exhibitions, accounts, uploads, persistence or deployed services yet. See [progress](PROGRESS.md) for current gates.

## Local setup

Use Node 24.22.3 (Krypton LTS), npm 11.19.1 and Git (tested with 2.56.1). With nvm, run `nvm install` and `nvm use` from the checkout. No credentials or environment file required. If the default npm cache is read-only on Codex Cloud, set `export npm_config_cache=/workspace/.npm-cache` first.

```sh
npm ci
npm run dev
```

Open the local address printed by Next.js. Stop the dev server before production checks.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Alternatively, skip the browser download and run `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run e2e` on a Linux machine with Chromium there. Pass the variable in the shell. Playwright starts the production build on loopback port 3197, runs desktop and mobile emulation and writes screenshots under test-results. For manual production checks use `npm start` after the build.

## Boundaries

src/app hosts routes and the document shell. The following source directories reserve responsibilities only.

|Directory under src|Planned responsibility|
|---|---|
|domain|Validated versioned data and migrations|
|templates, assets|Typed definitions, compatible slots and reusable objects|
|scene, interactions|Shared client renderer, camera and object controls|
|editor, viewer|Creator tools and accessible visitor UI|
|services|Persistence and media adapters, isolated from rendering|

## Dependency decisions

Exact versions and transitive integrity hashes are in package-lock.json. These packages prepare later phases without shipping a scene on the root route.

|Purpose|Selected versions|
|---|---|
|App Router and rendering|Next 16.5.3 with React and React DOM 19.3.1|
|CSS generation|Tailwind and its PostCSS plugin 4.3.5|
|Client 3D|Three and types 0.187.0, Fiber 9.8.2 (React 19), Drei 10.7.9 (Fiber 9)|
|DOM motion and schema validation|Motion 15.0.3, Zod 4.6.7|
|Static checks|TypeScript 6.0.3, ESLint 9.39.5, eslint-config-next 16.5.3|
|Component checks|Vitest 5.1.2, jsdom 31.3.0, Testing Library React 16.3.3 and DOM 10.4.2|
|Browser checks|Playwright Test 1.66.1|

[MIT](LICENSE) covers original code. Direct dependencies use MIT except TypeScript and Playwright Test (Apache-2.0). Preserve separate upstream notices. Transitives include MPL-2.0 tooling, LGPL libvips and CC-BY-4.0 browser data. Review actual redistributed bundles and notice/source obligations before release. See the [asset ledger](ASSET_LICENSES.md) for content rights. User uploads are excluded from the project license.

Follow [AWS compliance](AWS_COMPLIANCE.md) for the mandatory development skill and outstanding rules checks. No AWS runtime packages or deployment required for this scaffold.
