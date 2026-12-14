import * as React from "react";
import { getCmsDashboardSummary } from "@workspace/db";
import { loadMonorepoEnv } from "@workspace/db/env";
import { requireAdminSession } from "@/lib/auth";
import { CmsShell } from "@/components/cms-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  const summary = await getCmsDashboardSummary();
  loadMonorepoEnv();
  const webAppUrl =
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    process.env.WEB_APP_URL?.trim() ||
    "http://localhost:3000";

  return (
    <CmsShell
      adminEmail={session.email}
      adminName={session.name}
      dbConnected={summary.dbConnected}
      newApplicationsCount={summary.counts.newApplications}
      newLeadsCount={summary.counts.newLeads}
      webAppUrl={webAppUrl}
    >
      {children}
    </CmsShell>
  );
}
