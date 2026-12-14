import { getAllServices } from "@workspace/db";
import { ServicesManager } from "@/components/services-manager";

export const dynamic = "force-dynamic";

export default async function CmsServicesPage() {
  const items = await getAllServices({ includeUnpublished: true });
  return <ServicesManager initialItems={items} />;
}
