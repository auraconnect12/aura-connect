"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ShieldCheckIcon } from "@hugeicons/core-free-icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { CtaSection } from "@/components/marketing/home/cta-section";
import type { IndustryBlueprint } from "@/lib/cms/types";

interface ArchiveHeaderCopy {
	eyebrow?: string;
	headline?: string;
	subtext?: string;
}

interface IndustriesHubViewProps {
	industries: IndustryBlueprint[];
	header?: ArchiveHeaderCopy;
}

export function IndustriesHubView({
	industries,
	header,
}: IndustriesHubViewProps) {
	const [activeTab, setActiveTab] = React.useState(industries[0]?.slug ?? "fintech");

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Asymmetric Architectural Hero + Interactive Sector Explorer ── */}
			<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end pb-14 border-b border-border/60">
						<div className="lg:col-span-7">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
								{header?.eyebrow || "Specialized Sectors"}
							</span>
							<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] xl:text-[2.95rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-6 max-w-2xl">
								{header?.headline ||
									"Domain-calibrated teams for regulated and high-growth verticals."}
							</h1>
							<p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl font-normal">
								{header?.subtext ||
									"Six specialized BPO practices built around strict compliance postures, clean-desk facilities, and sector-trained specialists."}
							</p>
						</div>

						<div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3.5 lg:justify-end">
							<Link
								href="/security"
								className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-6 py-3.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
							>
								<HugeiconsIcon icon={ShieldCheckIcon} strokeWidth={2} className="size-4 text-forest-surface" />
								<span>Compliance &amp; Security</span>
							</Link>
							<Link
								href="/contact"
								className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
							>
								<span>Request Sector Brief</span>
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Link>
						</div>
					</div>

					{/* Interactive Vertical Spotlight Tabs (@workspace/ui Tabs) */}
					<div className="pt-12 sm:pt-14">
						<Tabs value={activeTab} onValueChange={setActiveTab}>
							<TabsList
								variant="line"
								aria-label="Inspect industry vertical blueprint"
								className="w-full justify-start gap-x-6 flex-wrap h-auto rounded-none p-0 pb-0 mb-8"
							>
								{industries.map((ind) => (
									<TabsTrigger
										key={ind.slug}
										value={ind.slug}
										className="flex-none pb-3 pt-0 px-0 text-xs sm:text-sm cursor-pointer data-active:font-semibold"
									>
										<span className="font-mono text-[11px] text-forest-surface mr-1.5">
											{ind.number}
										</span>
										{ind.title}
									</TabsTrigger>
								))}
							</TabsList>

							{industries.map((ind) => (
								<TabsContent key={ind.slug} value={ind.slug}>
									<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch rounded-xl border border-border/75 bg-muted/20 p-6 sm:p-8 lg:p-10">
										<div className="lg:col-span-7 flex flex-col justify-between">
											<div>
												<span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-forest-surface block mb-2">
													{ind.number} // SECTOR SPOTLIGHT
												</span>
												<h2 className="text-xl sm:text-2xl font-medium font-heading text-foreground tracking-normal mb-3">
													{ind.heroHeadline}
												</h2>
												<p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
													{ind.overview}
												</p>
											</div>

											<div className="flex flex-wrap items-center gap-3 pt-2">
												<Link
													href={`/industries/${ind.slug}`}
													className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
												>
													<span>Explore {ind.title} Blueprint</span>
													<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
												</Link>
												<Link
													href={`/contact?industry=${ind.slug}`}
													className="inline-flex items-center rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
												>
													Scope Sector Team
												</Link>
											</div>
										</div>

										<div className="lg:col-span-5 rounded-xl bg-forest text-white p-6 sm:p-7 flex flex-col justify-between">
											<div>
												<span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary block mb-4">
													Verified Vertical Benchmarks
												</span>
												<div className="divide-y divide-white/12 border-y border-white/12">
													{ind.keyMetrics.map((m) => (
														<div
															key={m.label}
															className="py-3.5 flex items-baseline justify-between gap-4"
														>
															<span className="text-xs sm:text-sm text-forest-muted">
																{m.label}
															</span>
															<span className="font-heading text-lg sm:text-xl font-medium tracking-normal text-white shrink-0">
																{m.value}
															</span>
														</div>
													))}
												</div>
											</div>

											<div className="pt-5 flex items-center justify-between text-xs font-mono text-forest-muted">
												<span>Governance</span>
												<span className="text-white">
													{ind.complianceStandards.slice(0, 3).join(" · ")}
												</span>
											</div>
										</div>
									</div>
								</TabsContent>
							))}
						</Tabs>
					</div>
				</div>
			</section>

			{/* ── 2. Complete 6-Industry Hairline Directory ── */}
			<section className="w-full py-20 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Full Sector Index
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2]">
							Choose your industry to inspect workflows &amp; compliance SLAs.
						</h2>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border/70">
						{industries.map((ind) => (
							<div
								key={ind.slug}
								id={ind.slug}
								className="p-7 sm:p-9 border-r border-b border-border/70 flex flex-col justify-between scroll-mt-24 hover:bg-muted/20 transition-colors"
							>
								<div>
									<div className="flex items-center justify-between gap-4 mb-5">
										<span className="font-mono text-xs font-bold tracking-widest text-forest-surface">
											{ind.number} // VERTICAL
										</span>
										<span className="font-mono text-[11px] text-muted-foreground">
											Ramp: {ind.deploymentWindow}
										</span>
									</div>

									<h3 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal mb-2">
										{ind.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed mb-6">
										{ind.tagline}
									</p>

									<div className="border-t border-border/60 pt-4 mb-6 space-y-2">
										{ind.workflows.slice(0, 2).map((wf) => (
											<div
												key={wf.title}
												className="flex items-baseline justify-between gap-4 text-xs sm:text-sm"
											>
												<span className="font-medium text-foreground/90">
													{wf.title}
												</span>
												<span className="font-mono text-xs text-forest-surface shrink-0">
													{wf.slaTarget}
												</span>
											</div>
										))}
									</div>
								</div>

								<div className="pt-4 border-t border-border/60 flex items-center justify-between gap-4">
									<span className="font-mono text-[11px] text-muted-foreground truncate">
										{ind.complianceStandards.join(" · ")}
									</span>
									<Link
										href={`/industries/${ind.slug}`}
										className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-forest-surface transition-colors shrink-0"
									>
										<span>View Blueprint</span>
										<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
									</Link>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			<CtaSection />
		</div>
	);
}

export default IndustriesHubView;
