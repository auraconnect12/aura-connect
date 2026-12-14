import {
  getAllSiteSections,
  getCmsDashboardSummary,
  getResendConfigStatus,
  getSiteSectionPayload,
  type ContactFormPayload,
  type ContactPagePayload,
} from "@workspace/db";
import { FormsStudio } from "@/components/forms-studio";

export const dynamic = "force-dynamic";

export default async function FormsPage() {
  await getAllSiteSections();
  const [formConfig, contactPage, summary] = await Promise.all([
    getSiteSectionPayload<ContactFormPayload>("contact.form"),
    getSiteSectionPayload<ContactPagePayload>("contact.page"),
    getCmsDashboardSummary(),
  ]);
  const resendStatus = getResendConfigStatus();
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";

  return (
    <FormsStudio
      formConfig={formConfig}
      contactPage={contactPage}
      defaultRecipientEmail={resendStatus.toEmail}
      leadsCount={summary.counts.leads}
      applicationsCount={summary.counts.applications}
      webAppUrl={webAppUrl}
    />
  );
}
