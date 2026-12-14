import { getAllJobs } from "@workspace/db";
import { CareersManager } from "@/components/careers-manager";

export const dynamic = "force-dynamic";

export default async function CmsCareersPage() {
  const items = await getAllJobs({ includeAllStatuses: true });
  return <CareersManager initialItems={items} />;
}
