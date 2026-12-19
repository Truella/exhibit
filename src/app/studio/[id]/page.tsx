import Studio from "../../../editor/studio";
import { studioAccess } from "../../../server/studio-access";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return studioAccess((cloud) => <Studio id={id} cloud={cloud} />);
}
