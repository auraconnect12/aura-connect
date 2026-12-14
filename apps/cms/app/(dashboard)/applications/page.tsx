import { listJobApplications } from "@workspace/db";
import { ApplicationsInbox } from "@/components/applications-inbox";

export const dynamic = "force-dynamic";

export default async function CmsApplicationsPage() {
  const items = await listJobApplications();
  return <ApplicationsInbox initialItems={items} />;
}
