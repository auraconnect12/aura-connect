import { notFound } from "next/navigation";
import type { ArchivesPagesPayload, SiteSettingsPayload } from "@workspace/db";
import { IndustriesHubView } from "@/components/marketing/industries";
import { getCachedIndustries, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Industries We Serve | Aura BPO",
	description:
		"Domain-calibrated BPO practices built for Fintech, Healthcare, E-Commerce, SaaS, Logistics, and Travel operations.",
};

export default async function IndustriesPage() {
	const [industries, archives, settings] = await Promise.all([
		getCachedIndustries(),
		getCachedSection<ArchivesPagesPayload>("archives.pages"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.industries === false) {
		notFound();
	}
	return (
		<IndustriesHubView
			industries={industries}
			header={{
				eyebrow: archives?.industriesEyebrow,
				headline: archives?.industriesHeadline,
				subtext: archives?.industriesSubtext,
			}}
		/>
	);
}
