import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import type { ServicesPagePayload } from "@workspace/db";

const BENCHMARKS = [
	{ value: "08", label: "Specialized BPO Practices" },
	{ value: "14–21d", label: "Dedicated Team Launch" },
	{ value: "95%+", label: "QA Calibration Benchmark" },
	{ value: "24/7", label: "Multi-Timezone Coverage" },
];

export function ServicesHeroSection({ content }: { content?: ServicesPagePayload }) {
	const benchmarks = content?.benchmarks?.length ? content.benchmarks : BENCHMARKS;
	return (
		<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 border-b border-border/60">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				{/* ── Top Asymmetric Editorial Split ── */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center pb-14 sm:pb-18">
					{/* Left Column: Editorial Headline & Direct Actions */}
					<div className="lg:col-span-7 flex flex-col items-start">
						<span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface dark:text-primary font-mono mb-4 block">
							{content?.eyebrow || "Services & Capabilities"}
						</span>

						<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] xl:text-[2.9rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-6 max-w-2xl">
							{content?.headline || "Dedicated BPO teams built for consistent, scalable service."}
						</h1>

						<p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-xl mb-8 sm:mb-10 font-normal">
							{content?.subtext ||
								"Eight specialized outsourcing practices—from 24/7 customer support and technical helpdesks to UK accountancy, finance, back-office, HR, and creative operations."}
						</p>

						<div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
							<Link
								href="/contact"
								className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px"
							>
								<span>{content?.primaryCta || "Build a Dedicated Team"}</span>
								<HugeiconsIcon
									icon={ArrowRight01Icon}
									strokeWidth={2}
									className="size-4"
								/>
							</Link>
							<a
								href="#capabilities"
								className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground transition-colors hover:bg-muted active:translate-y-px"
							>
								{content?.secondaryCta || "Browse 8 Practices"}
							</a>
						</div>
					</div>

					{/* Right Column: Architectural Operations Showcase Mosaic */}
					<div className="lg:col-span-5 w-full">
						<div className="grid grid-cols-12 gap-3.5">
							{/* Top Full-Width Architectural Operations Photo */}
							<div className="col-span-12 relative aspect-[16/10] rounded-xl overflow-hidden border border-border/70 bg-muted">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={
										content?.heroImage ||
										"https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80"
									}
									alt="Dedicated operations specialists collaborating across laptops with headsets"
									className="h-full w-full object-cover object-center"
								/>
							</div>

							{/* Bottom Left: Architectural Workspace Corridor */}
							<div className="col-span-5 relative rounded-xl overflow-hidden border border-border/70 bg-muted min-h-[156px]">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80"
									alt="Modern glass-and-oak enterprise delivery office"
									className="h-full w-full object-cover object-center"
								/>
							</div>

							{/* Bottom Right: High-Contrast Forest Governance Anchor Block */}
							<a
								href="#capabilities"
								className="group col-span-7 rounded-xl bg-forest dark:bg-forest-surface/65 text-white border border-forest-surface dark:border-white/12 p-4 sm:p-5 flex flex-col justify-between transition-colors hover:border-primary/50"
							>
								<div className="flex items-center justify-between gap-2">
									<span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
										Onboarding Sprint
									</span>
									<HugeiconsIcon
										icon={ArrowUpRight01Icon}
										strokeWidth={2}
										className="size-3.5 text-white/50 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
									/>
								</div>

								<div className="my-3">
									<span className="block text-xl sm:text-2xl font-bold font-heading tracking-[-0.005em] text-white">
										14 Days
									</span>
									<p className="text-xs text-forest-muted leading-relaxed mt-1">
										Typical onboarding sprint from workflow discovery to live coverage.
									</p>
								</div>

								<div className="pt-2.5 border-t border-white/12 flex items-center justify-between text-[11px] font-mono text-white/85">
									<span>{benchmarks[0]?.value || "08"} Core Practices</span>
									<span className="text-primary">Explore &darr;</span>
								</div>
							</a>
						</div>
					</div>
				</div>

				{/* ── Bottom 4-Cell Hairline Operational Benchmark Bar ── */}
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

export default ServicesHeroSection;
