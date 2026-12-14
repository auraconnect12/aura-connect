import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { JobDetailView } from "@/components/marketing/careers";
import { getCachedJobBySlug, getCachedJobs, getCachedSection } from "@/lib/cms/server";

interface CareerRolePageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const jobs = await getCachedJobs();
	return jobs.map((job) => ({
		slug: job.slug,
	}));
}

export async function generateMetadata({
	params,
}: CareerRolePageProps): Promise<Metadata> {
	const { slug } = await params;
	const job = await getCachedJobBySlug(slug);
	if (!job) {
		return { title: "Position Not Found | Aura Careers" };
	}
	return {
		title: `${job.title} (${job.hub}) | Aura Careers`,
		description: job.summary,
	};
}

export default async function CareerRoleDetailPage({
	params,
}: CareerRolePageProps) {
	const { slug } = await params;
	const [jobs, settings] = await Promise.all([
		getCachedJobs(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.careers === false) notFound();
	const currentIndex = jobs.findIndex((j) => j.slug === slug);

	if (currentIndex === -1) {
		notFound();
	}

	const job = jobs[currentIndex]!;
	const prevIndex = (currentIndex - 1 + jobs.length) % jobs.length;
	const nextIndex = (currentIndex + 1) % jobs.length;

	return (
		<JobDetailView
			job={job}
			prevJob={jobs[prevIndex]!}
			nextJob={jobs[nextIndex]!}
		/>
	);
}
