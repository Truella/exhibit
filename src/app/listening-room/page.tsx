import { SceneRuntime } from "../../viewer/runtime";
import { listeningRoom } from "../../templates/listening-room";

export default function Page() {
  return <SceneRuntime config={listeningRoom} />;
}
