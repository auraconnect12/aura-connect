import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { getCachedSection } from "@/lib/cms/server";
import { PlayStudioShell } from "@/components/play/play-studio-shell";

export const revalidate = 3600;

export default async function PlayPage() {
  const settings = await getCachedSection<SiteSettingsPayload>("site.settings");
  if (settings?.visibility?.pages?.play === false) {
    notFound();
  }

  return <PlayStudioShell />;
}
