import Dashboard from "../../editor/dashboard";
import { studioAccess } from "../../server/studio-access";

export const dynamic = "force-dynamic";

export default function Page() {
  return studioAccess((cloud) => <Dashboard cloud={cloud} />);
}
