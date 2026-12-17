import type { SiteGlobalPayload, StatusPagePayload } from "@workspace/db";
import { StatusView } from "@/components/marketing/status";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Operations Continuity & SLA Status | Aura BPO",
	description:
		"Inspect Aura's operational continuity pillars, 24/7 UTC shift coverage, business continuity failover SLAs, and interactive SLA downtime calculator.",
};

export default async function StatusPage() {
	const [global, statusContent] = await Promise.all([
		getCachedSection<SiteGlobalPayload>("site.global"),
		getCachedSection<StatusPagePayload>("tools.status"),
	]);

	return (
		<StatusView
			systemStatusText={global?.systemStatusText}
			content={statusContent}
		/>
	);
}
