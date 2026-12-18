import { notFound } from "next/navigation";
import type { ArchivesPagesPayload, SiteSettingsPayload } from "@workspace/db";
import { IndustriesHubView } from "@/components/marketing/industries";
import { getCachedIndustries, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Industries We Serve | Specialized BPO Outsourcing",
	description:
		"Dedicated BPO workflows tailored for Fintech, Healthcare, E-Commerce, SaaS, Logistics, and Travel brands seeking reliable 24/7 operations.",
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
