import { getCmsDashboardSummary } from "@workspace/db";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { OverviewPanel } from "@/components/overview-panel";

export const dynamic = "force-dynamic";

export default async function CmsOverviewPage() {
  const summary = await getCmsDashboardSummary();
  const storage = getCloudinaryConfig();

  return (
    <OverviewPanel
      dbConnected={summary.dbConnected}
      storageReady={storage.configured}
      counts={summary.counts}
      recentApplications={summary.recentApplications}
      recentLeads={summary.recentLeads}
    />
  );
}
