import { notFound } from "next/navigation";
import type { SecurityPagePayload, SiteSettingsPayload } from "@workspace/db";
import { SecurityView } from "@/components/marketing/security";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Security, Data Privacy & Governance",
	description:
		"Clean-desk policies, locked workstations, NDA governance, and GDPR-, ISO 27001-, HIPAA-, and PCI-aligned workflows protecting every client operation.",
};

export default async function SecurityPage() {
	const [content, settings] = await Promise.all([
		getCachedSection<SecurityPagePayload>("security.page"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.security === false) {
		notFound();
	}

	return (
		<SecurityView
			content={content}
			visibility={settings?.visibility?.securitySections}
		/>
	);
}
