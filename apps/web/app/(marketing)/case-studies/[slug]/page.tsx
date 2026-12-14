import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { CaseStudyDetailView } from "@/components/marketing/case-studies";
import {
	getCachedCaseStudies,
	getCachedCaseStudyBySlug,
	getCachedSection,
} from "@/lib/cms/server";

interface CaseStudyPageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const studies = await getCachedCaseStudies();
	return studies.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
	params,
}: CaseStudyPageProps): Promise<Metadata> {
	const { slug } = await params;
	const study = await getCachedCaseStudyBySlug(slug);
	if (!study) return { title: "Case Study Not Found | Aura BPO" };
	return {
		title: `${study.company} Case Study | Aura BPO`,
		description: study.summary,
	};
}

export default async function CaseStudyDetailPage({
	params,
}: CaseStudyPageProps) {
	const { slug } = await params;
	const [studies, settings] = await Promise.all([
		getCachedCaseStudies(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.caseStudies === false) notFound();
	const idx = studies.findIndex((s) => s.slug === slug);
	if (idx === -1) notFound();

	const study = studies[idx]!;
	const prevStudy = studies[(idx - 1 + studies.length) % studies.length]!;
	const nextStudy = studies[(idx + 1) % studies.length]!;

	return (
		<CaseStudyDetailView
			study={study}
			prevStudy={prevStudy}
			nextStudy={nextStudy}
		/>
	);
}
