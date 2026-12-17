import { getAllSiteSections } from "@workspace/db";
import { SectionsEditor } from "@/components/sections-editor";

export const dynamic = "force-dynamic";

export default async function SectionsPage() {
  const sections = await getAllSiteSections();
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";
  return <SectionsEditor sections={sections} webAppUrl={webAppUrl} />;
}
