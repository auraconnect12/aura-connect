import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { IndustryDetailView } from "@/components/marketing/industries";
import { getCachedIndustries, getCachedIndustryBySlug, getCachedSection } from "@/lib/cms/server";

interface IndustryPageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const industries = await getCachedIndustries();
	return industries.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
	params,
}: IndustryPageProps): Promise<Metadata> {
	const { slug } = await params;
	const ind = await getCachedIndustryBySlug(slug);
	if (!ind) return { title: "Industry Not Found | Aura BPO" };
	return {
		title: `${ind.title} Outsourcing | Aura BPO`,
		description: ind.tagline,
	};
}

export default async function IndustryDetailPage({ params }: IndustryPageProps) {
	const { slug } = await params;
	const [catalog, settings] = await Promise.all([
		getCachedIndustries(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.industries === false) notFound();
	const idx = catalog.findIndex((i) => i.slug === slug);
	if (idx === -1) notFound();

	const industry = catalog[idx]!;
	const prevIndustry = catalog[(idx - 1 + catalog.length) % catalog.length]!;
	const nextIndustry = catalog[(idx + 1) % catalog.length]!;

	return (
		<IndustryDetailView
			industry={industry}
			prevIndustry={prevIndustry}
			nextIndustry={nextIndustry}
		/>
	);
}
