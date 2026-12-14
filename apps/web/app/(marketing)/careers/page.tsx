import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import {
	CareersHeroSection,
	CareersJobBoard,
	CareersAcademySection,
	CareersStandardsSection,
} from "@/components/marketing/careers";
import { CAREER_DEPARTMENTS, CAREER_HUBS } from "@/lib/cms/careers-data";
import { getCachedJobs, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Careers & Open Positions | Aura BPO",
	description:
		"Explore open operations, technical support, QA coaching, and leadership roles across Aura's New York, London, Singapore, Manila, and remote hubs.",
};

export default async function CareersPage() {
	const [jobs, settings] = await Promise.all([
		getCachedJobs(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.careers === false) {
		notFound();
	}

	const vis = settings?.visibility?.careersSections;

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* Section 1: Editorial Careers Hero + Benchmarks */}
			{vis?.hero !== false && <CareersHeroSection openRolesCount={jobs.length} />}

			{/* Section 2: Searchable & Filterable Live Job Board */}
			{vis?.jobBoard !== false && (
				<CareersJobBoard
					jobs={jobs}
					departments={CAREER_DEPARTMENTS}
					hubs={CAREER_HUBS}
				/>
			)}

			{/* Section 3: Aura Academy & 4-Stage Career Progression Ladder */}
			{vis?.academy !== false && <CareersAcademySection />}

			{/* Section 4: Benefits, 4-Step Hiring Process & Recruitment Safety Notice */}
			{vis?.standards !== false && <CareersStandardsSection />}
		</div>
	);
}
