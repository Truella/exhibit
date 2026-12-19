# Exhibit

A no-code immersive exhibition builder in development. The root route opens the Phase 1 gallery with three original studies, guided navigation, an artwork list and local appearance settings. Appearance saves to the current browser. Open Listening Room from the gallery or visit /listening-room to choose between two original demo records and play them on the turntable. Open Letterbox at /letterbox to unfold three fictional notes and customize the paper, text and handwriting for the current visit. See [progress](doc/PROGRESS.md) for current gates.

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

Exact versions and transitive integrity hashes are in package-lock.json. The root route loads the WebGL scene on the client. The artwork list and appearance controls are available in the page interface.

|Purpose|Selected versions|
|---|---|
|App Router and rendering|Next 16.5.3 with React and React DOM 19.3.1|
|CSS generation|Tailwind and its PostCSS plugin 4.3.5|
|Client 3D|Three and types 0.187.0, Fiber 9.8.2 (React 19), Drei 10.7.9 (Fiber 9)|
|DOM motion and schema validation|Motion 15.0.3, Zod 4.6.7|
|Static checks|TypeScript 6.0.3, ESLint 9.39.5, eslint-config-next 16.5.3|
|Component checks|Vitest 5.1.2, jsdom 31.3.0, Testing Library React 16.3.3 and DOM 10.4.2|
|Browser checks|Playwright Test 1.66.1|

[MIT](LICENSE) covers original code. Direct dependencies use MIT except TypeScript and Playwright Test (Apache-2.0). Preserve separate upstream notices. Transitives include MPL-2.0 tooling, LGPL libvips and CC-BY-4.0 browser data. Review actual redistributed bundles and notice/source obligations before release. See the [asset ledger](doc/ASSET_LICENSES.md) for content rights. User uploads are excluded from the project license.

Follow [AWS compliance](doc/AWS_COMPLIANCE.md) for the mandatory development skill, verified rules and future deployment checks. No AWS runtime packages or deployment required for this scaffold.

## Project documentation

- [Product requirements](doc/PRD.md)
- [Technical requirements](doc/TECHNICAL_PRD.md)
- [Build plan](doc/BUILD_PLAN.md)

At `/memory-room`, explore Thanksgiving photographs from the Library of Congress, turn album pages, enlarge prints, or open the story plaque. Read-aloud requires a local English voice on the device. All captions and the full story are available in list view.

## Phase 3 review

At `/`, choose **Orbit** to switch between the straight gallery and its circular arrangement. Turn left or right to visit the next physical bay. Select a frame to approach it, then select it again to zoom or read its story. The plaque opens the same details directly. Previous and Next follow the configured order.

The [Phase 3 manifest](doc/phase-3/README.md) links to rendered desktop and mobile captures for each template and lists the six interactions.

## Creator Studio

Open `/studio` to create a browser-local draft from any of the four templates. Choose sample content or empty slots, edit objects in Content, and use Template, Appearance and Experience to set up the exhibition. Visitor preview opens the same scene and interactions with the editing controls hidden.

Draft settings use local storage and imported JPEG, PNG, WebP, MP3 and Ogg files use IndexedDB. Use the same browser profile to reopen a draft. Clearing site data removes drafts and imported media. The studio saves the creator's rights acknowledgement with the draft.

## AWS preview

Phase 5 adds a cloud mode for the Creator Studio. With the Gen 3 preview configured, creators sign in, save private drafts and publish a visitor link. For account, bucket, cost and deployment setup see the [AWS preview guide](doc/PHASE_5_SANDBOX.md). A host without Amplify configuration continues to open the browser-local studio.
