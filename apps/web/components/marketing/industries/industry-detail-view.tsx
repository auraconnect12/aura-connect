import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb";
import { CtaSection } from "@/components/marketing/home/cta-section";
import { getServiceById } from "@/components/marketing/services/services-data";
import type { IndustryBlueprint } from "@/lib/cms/types";

interface IndustryDetailViewProps {
	industry: IndustryBlueprint;
	prevIndustry: IndustryBlueprint;
	nextIndustry: IndustryBlueprint;
}

export function IndustryDetailView({
	industry,
	prevIndustry,
	nextIndustry,
}: IndustryDetailViewProps) {
	const mappedServices = industry.recommendedServices
		.map((id) => getServiceById(id))
		.filter((s) => s !== undefined);

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Breadcrumb + Architectural Hero ── */}
			<section className="w-full bg-background pt-10 sm:pt-14 pb-16 sm:pb-20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<Breadcrumb className="mb-8 sm:mb-10">
						<BreadcrumbList className="font-mono text-xs">
							<BreadcrumbItem>
								<BreadcrumbLink render={<Link href="/industries" />}>
									Industries
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbPage className="font-semibold">
									{industry.number} {industry.title}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
						<div className="lg:col-span-7">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
								{industry.number} / {industry.title}
							</span>
							<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
								{industry.heroHeadline}
							</h1>
							<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mb-8">
								{industry.overview}
							</p>

							<div className="flex flex-wrap items-center gap-3.5">
								<Link
									href={`/contact?industry=${industry.slug}`}
									className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
								>
									<span>Scope a {industry.title} Team</span>
									<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
								</Link>
								<Link
									href="/security"
									className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-muted transition-colors"
								>
									Inspect Security Controls
								</Link>
							</div>
						</div>

						<div className="lg:col-span-5 rounded-xl bg-forest text-white p-6 sm:p-8 border border-forest-surface">
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-5">
								Delivery &amp; Compliance Profile
							</span>

							<div className="divide-y divide-white/12 border-y border-white/12 mb-6">
								{industry.keyMetrics.map((m) => (
									<div
										key={m.label}
										className="py-4 flex items-baseline justify-between gap-4"
									>
										<span className="text-xs sm:text-sm text-forest-muted">
											{m.label}
										</span>
										<span className="font-heading text-xl sm:text-2xl font-medium tracking-[-0.005em] text-white">
											{m.value}
										</span>
									</div>
								))}
							</div>

							<div className="grid grid-cols-2 gap-4 text-xs">
								<div>
									<span className="font-mono uppercase text-forest-muted block mb-1">
										Team Launch
									</span>
									<span className="font-semibold text-white">
										{industry.deploymentWindow}
									</span>
								</div>
								<div>
									<span className="font-mono uppercase text-forest-muted block mb-1">
										Frameworks
									</span>
									<span className="font-semibold text-white">
										{industry.complianceStandards.join(" · ")}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── 2. Specialized Vertical Workflows & SLAs ── */}
			<section className="w-full py-20 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Operational Workflows
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2]">
							Core queues we staff and govern for {industry.title}.
						</h2>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border/70">
						{industry.workflows.map((wf, idx) => (
							<div
								key={wf.title}
								className="p-7 sm:p-9 border-r border-b border-border/70 flex flex-col justify-between"
							>
								<div>
									<div className="flex items-center justify-between gap-4 mb-4">
										<span className="font-mono text-xs font-bold text-forest-surface">
											0{idx + 1} // QUEUE
										</span>
										<span className="font-mono text-xs font-semibold text-foreground">
											{wf.slaTarget}
										</span>
									</div>
									<h3 className="text-lg font-medium font-heading text-foreground tracking-normal mb-2.5">
										{wf.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{wf.detail}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ── 3. Recommended Services Mapping ── */}
			<section className="w-full py-20 sm:py-24 bg-muted/20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
						<div>
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-2 block">
								Recommended Practices
							</span>
							<h2 className="text-xl sm:text-2xl font-medium font-heading tracking-normal text-foreground">
								Core BPO capabilities paired with {industry.title}.
							</h2>
						</div>
						<Link
							href="/services"
							className="text-sm font-semibold text-foreground hover:text-forest-surface transition-colors"
						>
							All 7 BPO Practices &rarr;
						</Link>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{mappedServices.map((service) => (
							<Link
								key={service.id}
								href={`/services/${service.id}`}
								className="group rounded-xl border border-border/75 bg-card p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-foreground/30"
							>
								<div>
									<span className="font-mono text-xs font-bold text-forest-surface block mb-3">
										{service.number} / {service.metricValue} {service.metricLabel}
									</span>
									<h3 className="text-lg font-medium font-heading tracking-normal text-foreground mb-2 group-hover:text-forest-surface transition-colors">
										{service.title}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed mb-5">
										{service.description}
									</p>
								</div>
								<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
									<span>Explore practice</span>
									<HugeiconsIcon
										icon={ArrowRight01Icon}
										strokeWidth={2}
										className="size-3.5 transition-transform group-hover:translate-x-1"
									/>
								</span>
							</Link>
						))}
					</div>
				</div>
			</section>

			{/* ── 4. Prev / Next Industry Switcher ── */}
			<section className="w-full py-10 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
					<Link
						href={`/industries/${prevIndustry.slug}`}
						className="group rounded-xl border border-border/70 p-5 sm:p-6 hover:border-foreground/30 transition-colors"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
							<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-3.5" />
							<span>Previous Sector</span>
						</span>
						<span className="block text-sm sm:text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors">
							{prevIndustry.number} · {prevIndustry.title}
						</span>
					</Link>
					<Link
						href={`/industries/${nextIndustry.slug}`}
						className="group rounded-xl border border-border/70 p-5 sm:p-6 text-left sm:text-right hover:border-foreground/30 transition-colors"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
							<span>Next Sector</span>
							<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
						</span>
						<span className="block text-sm sm:text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors">
							{nextIndustry.number} · {nextIndustry.title}
						</span>
					</Link>
				</div>
			</section>

			<CtaSection />
		</div>
	);
}

export default IndustryDetailView;
