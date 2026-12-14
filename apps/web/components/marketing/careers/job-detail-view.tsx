import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	ArrowLeft01Icon,
	ArrowRight01Icon,
	Tick01Icon,
} from "@hugeicons/core-free-icons";
import type { JobPosting } from "@/lib/cms/types";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb";
import { JobApplicationForm } from "./job-application-form";

interface JobDetailViewProps {
	job: JobPosting;
	prevJob: JobPosting;
	nextJob: JobPosting;
}

export function JobDetailView({ job, prevJob, nextJob }: JobDetailViewProps) {
	const specs = [
		{ label: "Department", value: job.department },
		{ label: "Location / Hub", value: job.hub },
		{ label: "Work Model", value: job.workModel },
		{ label: "Shift Schedule", value: job.shift },
		{ label: "Experience", value: job.experienceBand },
		{ label: "Compensation", value: job.compensationRange },
	];

	return (
		<div className="flex flex-col w-full overflow-hidden bg-background">
			{/* ── Main Content Split: Role Brief + Sticky Live Application Funnel ── */}
			<section className="w-full pt-10 sm:pt-14 pb-20 sm:pb-24 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					{/* Breadcrumb (@workspace/ui Breadcrumb) */}
					<Breadcrumb className="mb-8 sm:mb-10">
						<BreadcrumbList className="font-mono text-xs">
							<BreadcrumbItem>
								<BreadcrumbLink render={<Link href="/careers" />}>
									Careers
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<span>{job.department}</span>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbPage className="font-semibold truncate max-w-xs sm:max-w-md">
									{job.number} {job.title}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-16 items-start">
						{/* Left Column: Complete Role Breakdown */}
						<div className="lg:col-span-7 space-y-10 sm:space-y-12">
							{/* Role Headline */}
							<div>
								<div className="flex flex-wrap items-center gap-3 mb-3 font-mono text-xs font-bold uppercase tracking-[0.18em] text-forest-surface">
									<span>
										{job.number} / {job.department}
									</span>
									<span className="text-border">•</span>
									<span className="text-muted-foreground font-medium">
										{job.employmentType}
									</span>
								</div>

								<h1 className="text-2xl sm:text-3xl lg:text-[2.4rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
									{job.title}
								</h1>

								<p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-normal max-w-2xl">
									{job.summary}
								</p>
							</div>

							{/* Structured 6-Cell Specification Grid */}
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border/70">
								{specs.map((spec) => (
									<div
										key={spec.label}
										className="p-4 sm:p-5 border-r border-b border-border/70 bg-muted/15"
									>
										<span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground block mb-1">
											{spec.label}
										</span>
										<span className="text-sm font-semibold text-foreground leading-snug block">
											{spec.value}
										</span>
									</div>
								))}
							</div>

							{/* Role Overview */}
							<div>
								<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal mb-3">
									Role Overview
								</h2>
								<p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
									{job.overview}
								</p>
							</div>

							{/* Responsibilities */}
							<div>
								<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal mb-4">
									What You Will Own
								</h2>
								<ul className="space-y-3 border-t border-border/60 pt-5">
									{job.responsibilities.map((item) => (
										<li key={item} className="flex items-start gap-3 text-sm sm:text-base">
											<HugeiconsIcon
												icon={Tick01Icon}
												strokeWidth={2.2}
												className="size-4 text-forest-surface shrink-0 mt-1"
											/>
											<span className="text-foreground/90 leading-relaxed">
												{item}
											</span>
										</li>
									))}
								</ul>
							</div>

							{/* Requirements */}
							<div>
								<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal mb-4">
									What We Look For
								</h2>
								<ul className="space-y-3 border-t border-border/60 pt-5">
									{job.requirements.map((item) => (
										<li key={item} className="flex items-start gap-3 text-sm sm:text-base">
											<HugeiconsIcon
												icon={Tick01Icon}
												strokeWidth={2.2}
												className="size-4 text-forest-surface shrink-0 mt-1"
											/>
											<span className="text-foreground/90 leading-relaxed">
												{item}
											</span>
										</li>
									))}
								</ul>
							</div>

							{/* Benefits & Support */}
							<div>
								<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal mb-4">
									Compensation &amp; Support
								</h2>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border/60 pt-5">
									{job.benefits.map((item) => (
										<div
											key={item}
											className="rounded-lg border border-border/60 bg-muted/20 p-4 text-sm font-medium text-foreground/90 leading-snug"
										>
											{item}
										</div>
									))}
								</div>
							</div>
						</div>

						{/* Right Column: Sticky Live Application Form */}
						<div className="lg:col-span-5 lg:sticky lg:top-28 w-full">
							<JobApplicationForm
								jobSlug={job.slug}
								jobTitle={job.title}
								screeningQuestions={job.screeningQuestions}
								defaultShift={job.shift}
							/>
						</div>
					</div>
				</div>
			</section>

			{/* ── Prev / Next Role Switcher ── */}
			<section className="w-full py-10 sm:py-12 bg-muted/20">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
						<Link
							href={`/careers/${prevJob.slug}`}
							className="group flex flex-col justify-between rounded-xl border border-border/70 bg-background p-5 sm:p-6 transition-colors hover:border-foreground/30"
						>
							<span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
								<HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="size-3.5" />
								<span>Previous Role</span>
							</span>
							<span className="text-sm sm:text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors">
								{prevJob.number} · {prevJob.title}
							</span>
						</Link>

						<Link
							href={`/careers/${nextJob.slug}`}
							className="group flex flex-col justify-between sm:items-end text-left sm:text-right rounded-xl border border-border/70 bg-background p-5 sm:p-6 transition-colors hover:border-foreground/30"
						>
							<span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
								<span>Next Role</span>
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
							</span>
							<span className="text-sm sm:text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors">
								{nextJob.number} · {nextJob.title}
							</span>
						</Link>
					</div>
				</div>
			</section>
		</div>
	);
}

export default JobDetailView;
