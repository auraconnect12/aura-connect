import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { IndustriesHubView } from "@/components/marketing/industries";
import { getCachedIndustries, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Industries We Serve | Aura BPO",
	description:
		"Domain-calibrated BPO practices built for Fintech, Healthcare, E-Commerce, SaaS, Logistics, and Travel operations.",
};

export default async function IndustriesPage() {
	const [industries, settings] = await Promise.all([
		getCachedIndustries(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.industries === false) {
		notFound();
	}
	return <IndustriesHubView industries={industries} />;
}
