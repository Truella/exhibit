import { notFound } from "next/navigation";
import { z } from "zod";
import { cloudEnabled, CloudError } from "../../../server/cloud";
import { readPublication } from "../../../server/publishing";
import { PublicViewer } from "./public-viewer";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!cloudEnabled() || !z.uuid().safeParse(slug).success) notFound();
  let snapshot;
  try {
    snapshot = await readPublication(slug);
  } catch (error) {
    if (error instanceof CloudError && error.status === 404) notFound();
    return <main className="p-6"><p role="alert">This exhibition is temporarily unavailable.</p></main>;
  }
  return <PublicViewer snapshot={snapshot} />;
}
