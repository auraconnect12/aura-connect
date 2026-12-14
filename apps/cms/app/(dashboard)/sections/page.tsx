import { getAllSiteSections } from "@workspace/db";
import { SectionsEditor } from "@/components/sections-editor";

export const dynamic = "force-dynamic";

export default async function SectionsPage() {
  const sections = await getAllSiteSections();
  return <SectionsEditor sections={sections} />;
}
