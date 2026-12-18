import { SceneRuntime } from "../viewer/runtime";
import { galleryFixture } from "../templates/gallery";

export default function Page() {
  return <SceneRuntime config={galleryFixture} restoreGallery />;
}
