import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { CareersPagePayload } from "@workspace/db";

interface CareersHeroSectionProps {
	openRolesCount: number;
	content?: CareersPagePayload;
}

export function CareersHeroSection({
	openRolesCount,
	content,
}: CareersHeroSectionProps) {
	const formattedCount = String(openRolesCount).padStart(2, "0");

	const benchmarks = [
		{ value: formattedCount, label: "Active Open Roles" },
		{ value: "24/7", label: "Global Coverage Tracks" },
		{ value: "3 Weeks", label: "Paid Academy Onboarding" },
		{ value: "94%", label: "Leads Promoted Internally" },
	];

	return (
		<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 border-b border-border/60">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				{/* ── Asymmetric Editorial Split ── */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center pb-14 sm:pb-18">
					{/* Left Column: Typography & Actions */}
					<div className="lg:col-span-7 flex flex-col items-start">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
							{content?.eyebrow || "Global Careers"}
						</span>

						<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] xl:text-[2.95rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-6 max-w-2xl">
							{content?.headline || "Build your career inside teams engineered to last."}
						</h1>

						<p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-xl mb-8 sm:mb-10 font-normal">
							{content?.subtext ||
								"Join dedicated customer care specialists, Tier-2 engineers, QA coaches, and operations leads working across UK & EMEA, Americas, APAC & Gulf, and remote cohorts."}
						</p>

						<div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
							<a
								href="#open-positions"
								className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px"
							>
								<span>{content?.primaryCta || "Explore Open Positions"}</span>
								<HugeiconsIcon
									icon={ArrowDown01Icon}
									strokeWidth={2}
									className="size-4"
								/>
							</a>
							<a
								href="#hiring-process"
								className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground transition-colors hover:bg-muted active:translate-y-px"
							>
								<span>{content?.secondaryCta || "How We Hire"}</span>
								<HugeiconsIcon
									icon={ArrowRight01Icon}
									strokeWidth={2}
									className="size-4"
								/>
							</a>
						</div>
					</div>

					{/* Right Column: Operations Photography + Academy Standard Block */}
					<div className="lg:col-span-5 w-full">
						<div className="rounded-xl overflow-hidden border border-border/75 bg-card">
							<div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={
										content?.heroImage ||
										"https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
									}
									alt="Aura operations specialists collaborating across teams"
									className="h-full w-full object-cover object-center"
								/>
							</div>

							<div className="bg-forest text-white p-6 sm:p-7 border-t border-white/10">
								<div className="flex items-center justify-between gap-4 mb-3">
									<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
										People Standard
									</span>
									<span className="font-mono text-[11px] text-forest-muted">
										Zero Fee Hiring
									</span>
								</div>
								<p className="text-sm sm:text-base font-medium text-white leading-snug mb-3">
									Paid 3-week Aura Academy training, transparent weekly scorecards, and direct
									promotion pathways from frontline specialist to Team Lead.
								</p>
								<div className="pt-3 border-t border-white/12 flex items-center justify-between text-xs font-mono text-forest-muted">
									<span>UK &amp; EMEA · Americas · APAC &amp; Gulf</span>
									<span className="text-primary">Remote Cohort</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* ── Bottom 4-Cell Hairline Benchmark Strip ── */}
				<div className="grid grid-cols-2 lg:grid-cols-4 border-t border-border/60 divide-y lg:divide-y-0 divide-x divide-border/60">
					{benchmarks.map((stat) => (
						<div key={stat.label} className="py-6 sm:py-8 px-4 sm:px-6 first:pl-0">
							<span className="block text-xl sm:text-2xl font-bold font-heading tracking-[-0.005em] text-foreground">
								{stat.value}
							</span>
							<span className="mt-1 block text-xs sm:text-sm text-muted-foreground font-mono">
								{stat.label}
							</span>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export default CareersHeroSection;
