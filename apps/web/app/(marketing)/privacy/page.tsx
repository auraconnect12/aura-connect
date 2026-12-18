import { notFound } from "next/navigation";
import type {
	LegalPagesPayload,
	SiteGlobalPayload,
	SiteSettingsPayload,
} from "@workspace/db";
import { LegalDocumentView } from "@/components/marketing/legal/legal-document-view";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Privacy Policy",
	description:
		"How Aura Connect BPO protects global website visitor, candidate, and international client operational data under GDPR, CCPA, and strict privacy controls.",
};

export default async function PrivacyPolicyPage() {
	const [legal, global, settings] = await Promise.all([
		getCachedSection<LegalPagesPayload>("legal.pages"),
		getCachedSection<SiteGlobalPayload>("site.global"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.privacy === false) {
		notFound();
	}

	const pages = settings?.visibility?.pages;

	return (
		<LegalDocumentView
			doc={legal.privacy}
			activeSlug="privacy"
			contactEmail={global?.contactEmail || "contact@auraconnectbpo.com"}
			visibleLegal={{
				privacy: pages?.privacy !== false,
				terms: pages?.terms !== false,
				cookies: pages?.cookies !== false,
				security: pages?.security !== false,
			}}
		/>
	);
}
