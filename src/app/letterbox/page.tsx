import { SceneRuntime } from "../../viewer/runtime";
import { letterbox } from "../../templates/letterbox";

export default function Page() {
  return <SceneRuntime config={letterbox} />;
}
