import { notFound } from "next/navigation";
import type {
	LegalPagesPayload,
	SiteGlobalPayload,
	SiteSettingsPayload,
} from "@workspace/db";
import { LegalDocumentView } from "@/components/marketing/legal/legal-document-view";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Terms & Conditions",
	description:
		"Website Terms & Conditions, non-binding operational calculator disclosures, intellectual property, and commercial MSA/SOW governance for Aura Connect BPO.",
};

export default async function TermsPage() {
	const [legal, global, settings] = await Promise.all([
		getCachedSection<LegalPagesPayload>("legal.pages"),
		getCachedSection<SiteGlobalPayload>("site.global"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.terms === false) {
		notFound();
	}

	const pages = settings?.visibility?.pages;

	return (
		<LegalDocumentView
			doc={legal.terms}
			activeSlug="terms"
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
