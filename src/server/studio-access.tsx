import { CloudAccount } from "../editor/cloud-account";
import { CloudError, cloudEnabled, creator } from "./cloud";

export async function studioAccess(children: (cloud: boolean) => React.ReactNode) {
  if (!cloudEnabled()) return children(false);
  try {
    await creator();
    return <CloudAccount signedIn>{children(true)}</CloudAccount>;
  } catch (error) {
    if (error instanceof CloudError && error.status === 401) return <CloudAccount signedIn={false}>{null}</CloudAccount>;
    return <main className="p-6"><p role="alert">Cloud Studio is temporarily unavailable. Reload to try again.</p></main>;
  }
}
