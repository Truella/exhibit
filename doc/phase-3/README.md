# Phase 3 review manifest

The four routes pass version 1 exhibition configurations into [SceneRuntime](../../src/viewer/runtime.tsx). The gallery route can also restore the saved local gallery. The other routes use local fixtures. All rooms support replaceable content within their declared slots and available local media. Uploads, creator drafts and publishing are outside this phase.

## Rendered views

Playwright Chromium captures from the production build. Mobile uses the Pixel 7 browser profile. The guided gallery capture follows a saved stone floor setting. The circular arrangement is the same gallery template with orbit navigation.

| Template and fixture | Route | Desktop | Mobile |
|---|---|---|---|
| [Gallery](../../src/templates/gallery.ts) | `/` | [Guided](desktop-gallery.png) | [Guided](mobile-gallery.png) |
| Gallery with Orbit selected | `/` | [Circular](desktop-circular.png) | [Circular](mobile-circular.png) |
| [Listening Room](../../src/templates/listening-room.ts) | `/listening-room` | [Turntable](desktop-listening-room.png) | [Turntable](mobile-listening-room.png) |
| [Letterbox](../../src/templates/letterbox.ts) | `/letterbox` | [Tabletop](desktop-letterbox.png) | [Tabletop](mobile-letterbox.png) |
| [Memory Room](../../src/templates/memory-room.ts) | `/memory-room` | [Room](desktop-room.png) | [Room](mobile-room.png) |

## Interaction manifest

[Slot and content validation](../../src/domain/exhibition.ts) is shared by the [inspection registry](../../src/assets/registry.tsx) and [3D renderers](../../src/assets/meshes.ts). The envelope uses a DOM renderer in the inspection registry. Gallery labels reuse the Memory Room plaque geometry and open the associated frame story.

| Type | Template slots | Review action |
|---|---|---|
| frame | Gallery left, center, right and Memory Room left | Approach the work, inspect the story and zoom. Test the list alternative. |
| record | Listening Room left and right | Select a sleeve, play, mute and switch tracks. |
| turntable | Listening Room center | View the deck, check the linked records and watch the disc during playback with motion enabled. |
| envelope | Letterbox left, center and right | Open, unfold, customize and close. Check keyboard focus returns. |
| photo-album | Memory Room center | Turn pages, enlarge a photo and check captions and page boundaries. |
| plaque | Memory Room right | Read the story and try a local English voice if available. Close to stop. |

Review [media rights](../ASSET_LICENSES.md) for the Library of Congress photographs, generated audio and original graphics. The browser tests simulate speech cancellation. Physical-device playback, voice quality and GPU performance remain manual checks.

Reproduce the screenshots with `npm run build` followed by `npm run e2e -- --workers=1` using Playwright Chromium. The browser suite writes fresh captures under `test-results`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` for an installed system Chromium and `EXHIBIT_RECORD_GALLERY=1` for optional gallery interaction video with Playwright FFmpeg.
