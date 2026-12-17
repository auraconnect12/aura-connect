import { notFound } from "next/navigation";
import type { CareersPagePayload, SiteSettingsPayload } from "@workspace/db";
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
		"Explore open operations, technical support, QA coaching, and leadership roles across Aura's UK & EMEA, Americas, APAC & Gulf, and remote tracks.",
};

export default async function CareersPage() {
	const [jobs, careersPage, settings] = await Promise.all([
		getCachedJobs(),
		getCachedSection<CareersPagePayload>("careers.page"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.careers === false) {
		notFound();
	}

	const vis = settings?.visibility?.careersSections;
	const dynamicDepartments = Array.from(
		new Set([...CAREER_DEPARTMENTS, ...jobs.map((j) => j.department).filter(Boolean)])
	);
	const dynamicHubs = Array.from(
		new Set([...CAREER_HUBS, ...jobs.map((j) => j.hub).filter(Boolean)])
	);

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* Section 1: Editorial Careers Hero + Benchmarks */}
			{vis?.hero !== false && (
				<CareersHeroSection openRolesCount={jobs.length} content={careersPage} />
			)}

			{/* Section 2: Searchable & Filterable Live Job Board */}
			{vis?.jobBoard !== false && (
				<CareersJobBoard
					jobs={jobs}
					departments={dynamicDepartments}
					hubs={dynamicHubs}
				/>
			)}

			{/* Section 3: Aura Academy & 4-Stage Career Progression Ladder */}
			{vis?.academy !== false && <CareersAcademySection content={careersPage} />}

			{/* Section 4: Benefits, 4-Step Hiring Process & Recruitment Safety Notice */}
			{vis?.standards !== false && <CareersStandardsSection content={careersPage} />}
		</div>
	);
}
