import { notFound } from "next/navigation";
import type { ArchivesPagesPayload, SiteSettingsPayload } from "@workspace/db";
import { CaseStudiesHubView } from "@/components/marketing/case-studies";
import { getCachedCaseStudies, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Case Studies & Client Outcomes | Aura BPO",
	description:
		"Measured SLA adherence, first-contact resolution lifts, and cost reduction outcomes across Aura BPO deployments.",
};

export default async function CaseStudiesPage() {
	const [studies, archives, settings] = await Promise.all([
		getCachedCaseStudies(),
		getCachedSection<ArchivesPagesPayload>("archives.pages"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.caseStudies === false) {
		notFound();
	}
	return (
		<CaseStudiesHubView
			studies={studies}
			header={{
				eyebrow: archives?.caseStudiesEyebrow,
				headline: archives?.caseStudiesHeadline,
				subtext: archives?.caseStudiesSubtext,
			}}
		/>
	);
}
