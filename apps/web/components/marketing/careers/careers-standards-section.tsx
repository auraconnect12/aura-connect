import { HugeiconsIcon } from "@hugeicons/react";
import { ShieldCheckIcon } from "@hugeicons/core-free-icons";
import type { CareersPagePayload } from "@workspace/db";

const BENEFITS = [
	{
		number: "01",
		title: "Day-One Health & Dependent Care",
		detail:
			"Comprehensive medical, dental, and wellness coverage tailored to local regional standards with family dependent tiers.",
	},
	{
		number: "02",
		title: "Paid Aura Academy Onboarding",
		detail:
			"Full compensation during 3-week SOP immersion, product workshops, and QA sandbox certification prior to go-live.",
	},
	{
		number: "03",
		title: "Transparent Shift Differentials",
		detail:
			"Guaranteed night, weekend, and public-holiday differential premiums across 24/7 follow-the-sun rosters.",
	},
	{
		number: "04",
		title: "Quarterly Quality Incentives",
		detail:
			"Performance bonuses tied to calibrated QA scores and customer satisfaction — never unrealistic handle-time pressure.",
	},
	{
		number: "05",
		title: "Ergonomic Hubs & Hardware",
		detail:
			"Quiet clean-desk workspaces with dual-monitor setups, fiber redundancy, and remote workstation allowances.",
	},
	{
		number: "06",
		title: "Sponsored Certifications",
		detail:
			"Annual reimbursement budgets for ITIL, cloud engineering, compliance (ACAMS), and coaching credentials.",
	},
];

const HIRING_STEPS = [
	{
		step: "01",
		title: "2-Minute Direct Application",
		detail:
			"Submit your CV directly to the open role. Every submission is reviewed by a regional hiring lead — zero black-hole bots.",
	},
	{
		step: "02",
		title: "Role & Language Screen (20 mins)",
		detail:
			"Brief conversation covering your communication clarity, shift preferences, and relevant domain experience.",
	},
	{
		step: "03",
		title: "Practical Scenario Calibration (45 mins)",
		detail:
			"Hands-on walkthrough mirroring the real queue — ticket triage, customer recovery, or API diagnostics with a Team Lead.",
	},
	{
		step: "04",
		title: "Structured Offer & Cohort Assignment",
		detail:
			"Written compensation breakdown, equipment provisioning, and confirmed start date for the next Aura Academy class.",
	},
];

export function CareersStandardsSection({
	content,
}: {
	content?: CareersPagePayload;
}) {
	return (
		<section className="w-full py-20 sm:py-28 bg-background">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 space-y-20 sm:space-y-24">
				{/* ── Part 1: Benefits & Work Standards ── */}
				<div>
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							{content?.standardsEyebrow || "Benefits & Support"}
						</span>
						<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.22]">
							{content?.standardsHeadline ||
								"Structured support so teams can focus on craft."}
						</h2>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-border/70">
						{BENEFITS.map((benefit) => (
							<div
								key={benefit.number}
								className="p-7 sm:p-8 border-r border-b border-border/70 flex flex-col justify-between"
							>
								<div>
									<span className="font-mono text-xs font-bold text-forest-surface block mb-4">
										{benefit.number}
									</span>
									<h3 className="text-base font-medium font-heading text-foreground tracking-normal mb-2">
										{benefit.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{benefit.detail}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* ── Part 2: 4-Step Hiring Process + Recruitment Security Notice ── */}
				<div
					id="hiring-process"
					className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start scroll-mt-20"
				>
					<div className="lg:col-span-7">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Hiring Process
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2] mb-8">
							Four transparent steps from application to Day 1.
						</h2>

						<div className="border-t border-border/70 divide-y divide-border/60">
							{HIRING_STEPS.map((item) => (
								<div key={item.step} className="grid grid-cols-[3rem_1fr] gap-4 py-5">
									<span className="font-mono text-xs font-bold text-forest-surface pt-1">
										{item.step}
									</span>
									<div>
										<h3 className="text-sm sm:text-base font-medium font-heading text-foreground tracking-normal">
											{item.title}
										</h3>
										<p className="text-sm text-muted-foreground leading-relaxed mt-1">
											{item.detail}
										</p>
									</div>
								</div>
							))}
						</div>
					</div>

					{/* Right Column: Anti-Recruitment Fraud & Candidate Privacy Notice */}
					<div className="lg:col-span-5">
						<div className="rounded-xl border border-border/75 bg-muted/25 p-6 sm:p-8 space-y-5">
							<div className="flex items-center gap-3">
								<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-forest text-primary">
									<HugeiconsIcon
										icon={ShieldCheckIcon}
										strokeWidth={2}
										className="size-5"
									/>
								</div>
								<div>
									<span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-forest-surface block">
										Candidate Trust Notice
									</span>
									<h3 className="text-base font-medium font-heading text-foreground tracking-normal">
										Recruitment Safety Guidelines
									</h3>
								</div>
							</div>

							<p className="text-sm text-muted-foreground leading-relaxed">
								To protect candidates from unauthorized third-party impersonation scams,
								all legitimate Aura hiring follows strict verification rules:
							</p>

							<ul className="space-y-3 border-t border-border/60 pt-4 text-sm text-foreground/90">
								<li className="flex items-start gap-2.5">
									<span className="font-mono text-xs font-bold text-forest-surface mt-0.5">
										01
									</span>
									<span>
										Aura never charges application, assessment, training, or hardware deposit fees.
									</span>
								</li>
								<li className="flex items-start gap-2.5">
									<span className="font-mono text-xs font-bold text-forest-surface mt-0.5">
										02
									</span>
									<span>
										We never request banking PINs, credit card details, or national ID copies prior to a formal signed offer.
									</span>
								</li>
								<li className="flex items-start gap-2.5">
									<span className="font-mono text-xs font-bold text-forest-surface mt-0.5">
										03
									</span>
									<span>
										Official recruitment correspondence originates strictly from verified{" "}
										<span className="font-mono text-xs font-semibold">
											{content?.safetyDomain || "@auraconnectbpo.com"}
										</span>{" "}
										addresses.
									</span>
								</li>
							</ul>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default CareersStandardsSection;
