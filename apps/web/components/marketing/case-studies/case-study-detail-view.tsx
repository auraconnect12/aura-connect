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
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@workspace/ui/components/table";
import { CtaSection } from "@/components/marketing/home/cta-section";
import type { CaseStudyRecord } from "@/lib/cms/types";

interface CaseStudyDetailViewProps {
	study: CaseStudyRecord;
	prevStudy: CaseStudyRecord;
	nextStudy: CaseStudyRecord;
}

export function CaseStudyDetailView({
	study,
	prevStudy,
	nextStudy,
}: CaseStudyDetailViewProps) {
	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Breadcrumb & Hero Summary ── */}
			<section className="w-full bg-background pt-10 sm:pt-14 pb-16 sm:pb-20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<Breadcrumb className="mb-8 sm:mb-10">
						<BreadcrumbList className="font-mono text-xs">
							<BreadcrumbItem>
								<BreadcrumbLink render={<Link href="/case-studies" />}>
									Case Studies
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbPage className="font-semibold">
									{study.number} {study.company}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
						<div className="lg:col-span-8">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
								{study.number} / {study.industry} · {study.practice}
							</span>
							<h1 className="text-2xl sm:text-3xl lg:text-[2.4rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
								{study.title}
							</h1>
							<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
								{study.summary}
							</p>
						</div>

						<div className="lg:col-span-4 rounded-xl bg-forest text-white p-6 sm:p-7">
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary block mb-3">
								Primary Outcome
							</span>
							<span className="text-3xl sm:text-4xl font-bold font-heading tracking-[-0.005em] block">
								{study.headlineStat}
							</span>
							<span className="text-sm text-forest-muted block mt-1 mb-5">
								{study.headlineLabel}
							</span>
							<div className="border-t border-white/15 pt-4 grid grid-cols-2 gap-4 text-xs">
								<div>
									<span className="font-mono uppercase text-forest-muted block mb-0.5">
										Team Size
									</span>
									<span className="font-semibold text-white">{study.podSize}</span>
								</div>
								<div>
									<span className="font-mono uppercase text-forest-muted block mb-0.5">
										Ramp Window
									</span>
									<span className="font-semibold text-white">{study.deploymentTime}</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── 2. Narrative & Audited Before/After Table ── */}
			<section className="w-full py-16 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 space-y-14">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
						<div className="lg:col-span-6">
							<span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-forest-surface block mb-2">
								01 // Operational Bottleneck
							</span>
							<h2 className="text-xl font-medium font-heading tracking-normal text-foreground mb-3">
								The Challenge
							</h2>
							<p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
								{study.challenge}
							</p>
						</div>

						<div className="lg:col-span-6">
							<span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-forest-surface block mb-2">
								02 // Delivery Design
							</span>
							<h2 className="text-xl font-medium font-heading tracking-normal text-foreground mb-3">
								Team Structure
							</h2>
							<p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
								{study.solutionArchitecture}
							</p>
						</div>
					</div>

					{/* Before/After Comparison Table */}
					<div>
						<span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-forest-surface block mb-3">
							03 // Verified 90-Day Delta
						</span>
						<div className="rounded-xl border border-border/75 bg-card overflow-hidden">
							<Table>
								<TableHeader>
									<TableRow className="bg-muted/40">
										<TableHead className="px-6 py-3.5 font-mono text-xs uppercase">Metric</TableHead>
										<TableHead className="px-6 py-3.5 font-mono text-xs uppercase">Pre-Aura Baseline</TableHead>
										<TableHead className="px-6 py-3.5 font-mono text-xs uppercase">With Aura Team</TableHead>
										<TableHead className="px-6 py-3.5 font-mono text-xs uppercase text-right">Net Delta</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{study.beforeAfterMetrics.map((row) => (
										<TableRow key={row.metric}>
											<TableCell className="px-6 py-4 font-semibold text-foreground">{row.metric}</TableCell>
											<TableCell className="px-6 py-4 text-muted-foreground font-mono text-xs">{row.before}</TableCell>
											<TableCell className="px-6 py-4 text-foreground font-mono font-bold text-sm">{row.after}</TableCell>
											<TableCell className="px-6 py-4 text-right font-mono font-bold text-forest-surface">{row.delta}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					</div>

					{/* Client Testimonial Callout */}
					<div className="rounded-xl bg-muted/30 border border-border/75 p-7 sm:p-10">
						<blockquote className="text-lg sm:text-2xl font-heading font-medium text-foreground leading-snug mb-5 max-w-4xl">
							&ldquo;{study.quote}&rdquo;
						</blockquote>
						<div className="text-sm">
							<span className="font-bold text-foreground">{study.author}</span>
							<span className="text-muted-foreground"> — {study.role}</span>
						</div>
					</div>
				</div>
			</section>

			{/* ── 3. Prev / Next Case Study ── */}
			<section className="w-full py-10 bg-muted/20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
					<Link
						href={`/case-studies/${prevStudy.slug}`}
						className="group rounded-xl border border-border/70 bg-background p-5 sm:p-6 hover:border-foreground/30 transition-colors"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
							<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-3.5" />
							<span>Previous Case Study</span>
						</span>
						<span className="block text-sm sm:text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors">
							{prevStudy.company} — {prevStudy.headlineStat} {prevStudy.headlineLabel}
						</span>
					</Link>
					<Link
						href={`/case-studies/${nextStudy.slug}`}
						className="group rounded-xl border border-border/70 bg-background p-5 sm:p-6 text-left sm:text-right hover:border-foreground/30 transition-colors"
					>
						<span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
							<span>Next Case Study</span>
							<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
						</span>
						<span className="block text-sm sm:text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors">
							{nextStudy.company} — {nextStudy.headlineStat} {nextStudy.headlineLabel}
						</span>
					</Link>
				</div>
			</section>

			<CtaSection />
		</div>
	);
}

export default CaseStudyDetailView;
