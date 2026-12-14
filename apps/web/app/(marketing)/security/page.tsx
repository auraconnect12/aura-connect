import { notFound } from "next/navigation";
import type { SecurityPagePayload, SiteSettingsPayload } from "@workspace/db";
import { SecurityView } from "@/components/marketing/security";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Security, Compliance & Trust | Aura BPO",
	description:
		"SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 facility and endpoint governance across Aura delivery centers.",
};

export default async function SecurityPage() {
	const [content, settings] = await Promise.all([
		getCachedSection<SecurityPagePayload>("security.page"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.security === false) {
		notFound();
	}

	return <SecurityView content={content} />;
}
