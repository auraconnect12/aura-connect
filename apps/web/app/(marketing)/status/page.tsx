import { notFound } from "next/navigation";
import type {
	SiteGlobalPayload,
	SiteSettingsPayload,
	StatusPagePayload,
} from "@workspace/db";
import { StatusView } from "@/components/marketing/status";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Operations Continuity & Service Reliability",
	description:
		"Inspect Aura Connect's operational continuity pillars, 24/7 shift coverage windows, escalation response targets, and service reliability calculator.",
};

export default async function StatusPage() {
	const [global, statusContent, settings] = await Promise.all([
		getCachedSection<SiteGlobalPayload>("site.global"),
		getCachedSection<StatusPagePayload>("tools.status"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.status === false) {
		notFound();
	}

	return (
		<StatusView
			systemStatusText={global?.systemStatusText}
			content={statusContent}
			visibility={settings?.visibility?.statusSections}
		/>
	);
}
