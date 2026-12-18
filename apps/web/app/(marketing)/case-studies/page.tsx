import { notFound } from "next/navigation";
import type { ArchivesPagesPayload, SiteSettingsPayload } from "@workspace/db";
import { CaseStudiesHubView } from "@/components/marketing/case-studies";
import { getCachedCaseStudies, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Client Outcomes & Case Studies",
	description:
		"Explore how dedicated Aura Connect teams clear ticket backlogs, speed up response times, and lower operating overhead across fintech, SaaS, retail, and healthcare.",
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
