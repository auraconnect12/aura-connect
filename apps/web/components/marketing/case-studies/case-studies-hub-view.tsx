"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@workspace/ui/components/select";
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

interface ArchiveHeaderCopy {
	eyebrow?: string;
	headline?: string;
	subtext?: string;
}

interface CaseStudiesHubViewProps {
	studies: CaseStudyRecord[];
	header?: ArchiveHeaderCopy;
}

export function CaseStudiesHubView({
	studies,
	header,
}: CaseStudiesHubViewProps) {
	const [industryFilter, setIndustryFilter] = React.useState("all");

	const industries = React.useMemo(
		() => Array.from(new Set(studies.map((s) => s.industry))),
		[studies]
	);

	const filtered = React.useMemo(() => {
		if (industryFilter === "all") return studies;
		return studies.filter((s) => s.industry === industryFilter);
	}, [studies, industryFilter]);

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Editorial Outcomes Hero ── */}
			<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-border/60">
						<div className="max-w-3xl">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
								{header?.eyebrow || "Verified Outcomes"}
							</span>
							<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] xl:text-[2.95rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
								{header?.headline ||
									"Measured by SLA precision, resolution speed, and cost delta."}
							</h1>
							<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
								{header?.subtext ||
									"Audited client deployments demonstrating how dedicated regional teams eliminate backlogs and improve customer retention within the first 90 days."}
							</p>
						</div>

						<div className="w-full sm:w-64 shrink-0">
							<Select
								value={industryFilter}
								onValueChange={(value) => {
									if (value !== null) setIndustryFilter(value);
								}}
							>
								<SelectTrigger
									aria-label="Filter case studies by sector"
									className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
								>
									<SelectValue>
										{industryFilter === "all" ? "All Sectors" : industryFilter}
									</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									<SelectItem value="all">All Sectors</SelectItem>
									{industries.map((ind) => (
										<SelectItem key={ind} value={ind}>
											{ind}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					{/* Outcomes Grid */}
					<div className="pt-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
						{filtered.map((study) => (
							<Link
								key={study.id}
								href={`/case-studies/${study.slug}`}
								className="group rounded-xl border border-border/75 bg-card p-7 sm:p-9 flex flex-col justify-between transition-colors hover:border-foreground/30"
							>
								<div>
									<div className="flex items-center justify-between gap-4 mb-6">
										<span className="font-mono text-xs font-bold uppercase tracking-wider text-forest-surface">
											{study.number} // {study.industry}
										</span>
										<span className="font-mono text-xs text-muted-foreground">
											{study.deploymentTime}
										</span>
									</div>

									<div className="flex items-baseline gap-3 mb-4 pb-5 border-b border-border/60">
										<span className="text-3xl sm:text-4xl font-bold font-heading text-foreground tracking-[-0.005em]">
											{study.headlineStat}
										</span>
										<span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
											{study.headlineLabel}
										</span>
									</div>

									<span className="font-mono text-xs text-muted-foreground block mb-1.5">
										{study.company} · {study.podSize}
									</span>
									<h2 className="text-lg sm:text-xl font-medium font-heading tracking-normal text-foreground leading-snug mb-3 group-hover:text-forest-surface transition-colors">
										{study.title}
									</h2>
									<p className="text-sm text-muted-foreground leading-relaxed mb-6">
										{study.summary}
									</p>
								</div>

								<div className="pt-4 border-t border-border/60 flex items-center justify-between text-sm font-semibold text-foreground">
									<span>Read Deployment Study</span>
									<HugeiconsIcon
										icon={ArrowRight01Icon}
										strokeWidth={2}
										className="size-4 transition-transform group-hover:translate-x-1"
									/>
								</div>
							</Link>
						))}
					</div>
				</div>
			</section>

			{/* ── 2. Cross-Account Audited SLA Ledger (@workspace/ui Table) ── */}
			<section className="w-full py-20 sm:py-24 bg-muted/20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-10">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Audited Ledger
						</span>
						<h2 className="text-xl sm:text-2xl font-medium font-heading tracking-normal text-foreground">
							90-Day Baseline Comparison Across Client Accounts
						</h2>
					</div>

					<div className="rounded-xl border border-border/75 bg-card overflow-hidden">
						<Table>
							<TableHeader>
								<TableRow className="bg-muted/40">
									<TableHead className="px-5 py-3.5 font-mono text-xs uppercase">Client</TableHead>
									<TableHead className="px-5 py-3.5 font-mono text-xs uppercase">Sector</TableHead>
									<TableHead className="px-5 py-3.5 font-mono text-xs uppercase">Practice</TableHead>
									<TableHead className="px-5 py-3.5 font-mono text-xs uppercase">Team Structure</TableHead>
									<TableHead className="px-5 py-3.5 font-mono text-xs uppercase text-right">Headline Outcome</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{studies.map((s) => (
									<TableRow key={s.id}>
										<TableCell className="px-5 py-4 font-semibold text-foreground">
											<Link href={`/case-studies/${s.slug}`} className="hover:underline">
												{s.company}
											</Link>
										</TableCell>
										<TableCell className="px-5 py-4 text-muted-foreground">{s.industry}</TableCell>
										<TableCell className="px-5 py-4 text-muted-foreground">{s.practice}</TableCell>
										<TableCell className="px-5 py-4 font-mono text-xs">{s.podSize}</TableCell>
										<TableCell className="px-5 py-4 text-right font-mono font-bold text-forest-surface">
											{s.headlineStat} {s.headlineLabel}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</div>
			</section>

			<CtaSection />
		</div>
	);
}

export default CaseStudiesHubView;
