import { getAllIndustries } from "@workspace/db";
import { IndustriesManager } from "@/components/industries-manager";

export const dynamic = "force-dynamic";

export default async function CmsIndustriesPage() {
  const items = await getAllIndustries({ includeUnpublished: true });
  return <IndustriesManager initialItems={items} />;
}
