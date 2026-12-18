import { SceneRuntime } from "../../viewer/runtime";
import { memoryRoom } from "../../templates/memory-room";

export default function Page() {
  return <SceneRuntime config={memoryRoom} />;
}
