import type { CareersPagePayload } from "@workspace/db";

const ACADEMY_LEVELS = [
	{
		step: "01 // FOUNDATION",
		title: "Certified Specialist",
		timeframe: "Month 0 – 6",
		summary:
			"Three weeks of paid Aura Academy training covering client brand voice, product knowledge, and sandbox QA certification before touching a live customer queue.",
	},
	{
		step: "02 // MASTERY",
		title: "Senior / Subject Matter Expert",
		timeframe: "Month 6 – 12",
		summary:
			"Escalation tier ownership, macro authoring, and peer shadowing for incoming Academy cohorts with elevated KPI bonus eligibility.",
	},
	{
		step: "03 // GOVERNANCE",
		title: "QA & Training Coach",
		timeframe: "Year 1 – 2",
		summary:
			"Run weekly double-blind scorecard calibrations with partner operations directors and lead Academy onboarding classes across shifts.",
	},
	{
		step: "04 // LEADERSHIP",
		title: "Operations Team Lead",
		timeframe: "Year 2+",
		summary:
			"Direct 15–50 FTE client delivery teams across timezones, present weekly executive SLA reviews, and mentor future team leads.",
	},
];

export function CareersAcademySection({
	content,
}: {
	content?: CareersPagePayload;
}) {
	const levels =
		content?.academyLevels && content.academyLevels.length > 0
			? content.academyLevels
			: ACADEMY_LEVELS;
	return (
		<section className="w-full bg-forest text-white py-20 sm:py-28 border-b border-white/10">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
					{/* Left Column */}
					<div className="lg:col-span-4 lg:sticky lg:top-28">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary mb-3 block">
							{content?.academyEyebrow || "Aura Academy"}
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-white leading-[1.2] mb-4">
							{content?.academyHeadline ||
								"A clear trajectory from first queue to leadership."}
						</h2>
						<p className="text-sm sm:text-base text-forest-muted leading-relaxed">
							{content?.academySubtext ||
								"Ninety-four percent of our Team Leads and QA Coaches began on a frontline team. Promotion criteria are documented, metric-backed, and reviewed quarterly."}
						</p>
					</div>

					{/* Right Column: 2x2 Architectural Hairline Progression */}
					<div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 border border-white/12 rounded-xl overflow-hidden bg-white/[0.015]">
						{levels.map((level, idx) => (
							<div
								key={level.step}
								className={`p-7 sm:p-9 flex flex-col justify-between ${
									idx % 2 === 0 ? "sm:border-r border-white/12" : ""
								} ${idx < 2 ? "border-b border-white/12" : ""} ${
									idx === 2 ? "border-b sm:border-b-0 border-white/12" : ""
								}`}
							>
								<div>
									<div className="flex items-center justify-between gap-2 mb-5">
										<span className="font-mono text-xs font-bold tracking-widest text-primary">
											{level.step}
										</span>
										<span className="font-mono text-[11px] text-forest-muted">
											{level.timeframe}
										</span>
									</div>
									<h3 className="text-lg font-medium font-heading text-white tracking-normal mb-3">
										{level.title}
									</h3>
									<p className="text-sm text-forest-muted leading-relaxed">
										{level.summary}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}

export default CareersAcademySection;
