import {
  getAllSiteSections,
  getSiteSectionPayload,
  type SiteSettingsPayload,
} from "@workspace/db";
import { SettingsStudio } from "@/components/settings-studio";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await getAllSiteSections();
  const initialSettings =
    await getSiteSectionPayload<SiteSettingsPayload>("site.settings");

  return <SettingsStudio initialSettings={initialSettings} />;
}
