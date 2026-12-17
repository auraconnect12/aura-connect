"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	Search01Icon,
	ArrowRight01Icon,
	Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { Input } from "@workspace/ui/components/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@workspace/ui/components/select";
import type { JobDepartment, JobHub, JobPosting, WorkModel } from "@/lib/cms/types";
import { JobApplicationForm } from "./job-application-form";

interface CareersJobBoardProps {
	jobs: JobPosting[];
	departments: JobDepartment[];
	hubs: JobHub[];
}

const WORK_MODELS: WorkModel[] = ["On-Site", "Hybrid", "Remote"];

export function CareersJobBoard({
	jobs,
	departments,
	hubs,
}: CareersJobBoardProps) {
	const [query, setQuery] = React.useState("");
	const [departmentFilter, setDepartmentFilter] = React.useState<string>("all");
	const [hubFilter, setHubFilter] = React.useState<string>("all");
	const [modelFilter, setModelFilter] = React.useState<string>("all");
	const [showTalentForm, setShowTalentForm] = React.useState(false);

	const dynamicDepartments = React.useMemo(
		() => Array.from(new Set([...departments, ...jobs.map((j) => j.department).filter(Boolean)])),
		[departments, jobs]
	);
	const dynamicHubs = React.useMemo(
		() => Array.from(new Set([...hubs, ...jobs.map((j) => j.hub).filter(Boolean)])),
		[hubs, jobs]
	);
	const dynamicModels = React.useMemo(
		() => Array.from(new Set([...WORK_MODELS, ...jobs.map((j) => j.workModel).filter(Boolean)])),
		[jobs]
	);

	const filteredJobs = React.useMemo(() => {
		const q = query.trim().toLowerCase();
		return jobs.filter((job) => {
			if (departmentFilter !== "all" && job.department !== departmentFilter) {
				return false;
			}
			if (hubFilter !== "all" && job.hub !== hubFilter) {
				return false;
			}
			if (modelFilter !== "all" && job.workModel !== modelFilter) {
				return false;
			}
			if (!q) return true;
			return (
				job.title.toLowerCase().includes(q) ||
				job.department.toLowerCase().includes(q) ||
				job.hub.toLowerCase().includes(q) ||
				job.summary.toLowerCase().includes(q)
			);
		});
	}, [jobs, query, departmentFilter, hubFilter, modelFilter]);

	const hasActiveFilters =
		query.trim() !== "" ||
		departmentFilter !== "all" ||
		hubFilter !== "all" ||
		modelFilter !== "all";

	const resetFilters = () => {
		setQuery("");
		setDepartmentFilter("all");
		setHubFilter("all");
		setModelFilter("all");
	};

	return (
		<section
			id="open-positions"
			className="w-full py-20 sm:py-24 lg:py-28 bg-background border-b border-border/60 scroll-mt-20"
		>
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				{/* ── Section Heading & Count ── */}
				<div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
					<div className="max-w-2xl">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Open Positions
						</span>
						<h2 className="text-2xl sm:text-3xl lg:text-[2.3rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2]">
							Roles across global operations and engineering.
						</h2>
					</div>

					<div className="font-mono text-xs sm:text-sm text-muted-foreground shrink-0">
						Showing{" "}
						<span className="font-bold text-foreground">{filteredJobs.length}</span> of{" "}
						<span className="font-bold text-foreground">{jobs.length}</span> open roles
					</div>
				</div>

				{/* ── Faceted Search & Filter Toolbar ── */}
				<div className="rounded-xl border border-border/75 bg-muted/25 p-4 sm:p-5 mb-8">
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
						<div className="lg:col-span-5 relative">
							<HugeiconsIcon
								icon={Search01Icon}
								strokeWidth={2}
								className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
							/>
							<Input
								type="search"
								aria-label="Search open roles"
								placeholder="Search by role, department, or region..."
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								className="h-10 pl-10 pr-3.5 border-border/80 bg-background"
							/>
						</div>

						<div className="lg:col-span-3">
							<Select
								value={departmentFilter}
								onValueChange={(value) => {
									if (value !== null) setDepartmentFilter(value);
								}}
							>
								<SelectTrigger
									aria-label="Filter by department"
									className="h-10 w-full border-border/80 bg-background px-3 text-sm"
								>
									<SelectValue>
										{departmentFilter === "all" ? "All Departments" : departmentFilter}
									</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									<SelectItem value="all">All Departments</SelectItem>
									{dynamicDepartments.map((dept) => (
										<SelectItem key={dept} value={dept}>
											{dept}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="lg:col-span-2">
							<Select
								value={hubFilter}
								onValueChange={(value) => {
									if (value !== null) setHubFilter(value);
								}}
							>
								<SelectTrigger
									aria-label="Filter by region or shift track"
									className="h-10 w-full border-border/80 bg-background px-3 text-sm"
								>
									<SelectValue>
										{hubFilter === "all" ? "All Regions" : hubFilter}
									</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									<SelectItem value="all">All Regions</SelectItem>
									{dynamicHubs.map((hub) => (
										<SelectItem key={hub} value={hub}>
											{hub}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="lg:col-span-2">
							<Select
								value={modelFilter}
								onValueChange={(value) => {
									if (value !== null) setModelFilter(value);
								}}
							>
								<SelectTrigger
									aria-label="Filter by work model"
									className="h-10 w-full border-border/80 bg-background px-3 text-sm"
								>
									<SelectValue>
										{modelFilter === "all" ? "All Models" : modelFilter}
									</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									<SelectItem value="all">All Models</SelectItem>
									{dynamicModels.map((model) => (
										<SelectItem key={model} value={model}>
											{model}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					{hasActiveFilters && (
						<div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
							<span className="font-mono text-muted-foreground">
								Active filters applied
							</span>
							<button
								type="button"
								onClick={resetFilters}
								className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-forest-surface transition-colors cursor-pointer"
							>
								<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} className="size-3.5" />
								<span>Reset filters</span>
							</button>
						</div>
					)}
				</div>

				{/* ── Architectural Hairline Job Ledger ── */}
				{filteredJobs.length > 0 ? (
					<div className="border-y border-border/70 divide-y divide-border/60">
						{filteredJobs.map((job) => (
							<Link
								key={job.id}
								href={`/careers/${job.slug}`}
								className="group grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center py-6 sm:py-7 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-lg transition-colors hover:bg-muted/35"
							>
								{/* Index + Role Title & Summary */}
								<div className="lg:col-span-6 flex items-start gap-4 sm:gap-5">
									<span className="font-mono text-xs font-bold text-forest-surface pt-1 shrink-0 tabular-nums">
										{job.number}
									</span>
									<div className="min-w-0">
										<h3 className="text-base sm:text-lg font-medium font-heading text-foreground tracking-normal group-hover:text-forest-surface transition-colors">
											{job.title}
										</h3>
										<p className="text-sm text-muted-foreground leading-relaxed mt-1 line-clamp-2 max-w-xl">
											{job.summary}
										</p>
									</div>
								</div>

								{/* Structured Metadata Grid */}
								<div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs pl-8 lg:pl-0">
									<div>
										<span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground block">
											Department
										</span>
										<span className="font-medium text-foreground mt-0.5 block">
											{job.department}
										</span>
									</div>
									<div>
										<span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground block">
											Region
										</span>
										<span className="font-medium text-foreground mt-0.5 block">
											{job.hub} · {job.workModel}
										</span>
									</div>
									<div className="col-span-2 sm:col-span-1">
										<span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground block">
											Experience
										</span>
										<span className="font-medium text-foreground mt-0.5 block">
											{job.experienceBand}
										</span>
									</div>
								</div>

								{/* Right Action */}
								<div className="lg:col-span-2 flex justify-start lg:justify-end pl-8 lg:pl-0">
									<span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground group-hover:text-forest-surface transition-colors">
										<span>View &amp; Apply</span>
										<HugeiconsIcon
											icon={ArrowRight01Icon}
											strokeWidth={2}
											className="size-4 transition-transform duration-200 group-hover:translate-x-1"
										/>
									</span>
								</div>
							</Link>
						))}
					</div>
				) : (
					<div className="rounded-xl border border-border/70 bg-muted/20 p-10 text-center">
						<p className="text-base font-semibold font-heading text-foreground mb-1">
							No open positions match those filters.
						</p>
						<p className="text-sm text-muted-foreground mb-5">
							Reset your filter criteria or submit your CV directly to our General Talent Network below.
						</p>
						<div className="flex flex-wrap items-center justify-center gap-3">
							<button
								type="button"
								onClick={resetFilters}
								className="rounded-lg border border-border bg-background px-5 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
							>
								Reset Filters
							</button>
							<button
								type="button"
								onClick={() => setShowTalentForm(true)}
								className="rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors cursor-pointer"
							>
								Join Talent Network
							</button>
						</div>
					</div>
				)}

				{/* ── Catch-All General Talent Network Band ── */}
				<div className="mt-10 rounded-xl border border-border/75 bg-muted/20 p-6 sm:p-8">
					<div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
						<div className="max-w-2xl">
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-1.5">
								General Talent Network
							</span>
							<h3 className="text-lg sm:text-xl font-medium font-heading text-foreground tracking-normal">
								Don&apos;t see an exact match today?
							</h3>
							<p className="text-sm text-muted-foreground mt-1 leading-relaxed">
								We open dedicated client cohorts every two weeks across bilingual CX, technical
								triage, and QA leadership. Share your profile and we will notify you first.
							</p>
						</div>

						<button
							type="button"
							aria-expanded={showTalentForm}
							onClick={() => setShowTalentForm((prev) => !prev)}
							className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer"
						>
							<span>
								{showTalentForm ? "Hide Application Form" : "Submit General Profile"}
							</span>
							<HugeiconsIcon
								icon={showTalentForm ? Cancel01Icon : ArrowRight01Icon}
								strokeWidth={2}
								className="size-4"
							/>
						</button>
					</div>

					{showTalentForm && (
						<div className="mt-8 pt-8 border-t border-border/60">
							<JobApplicationForm
								jobSlug="general-talent-network"
								jobTitle="General Talent Network"
								showDepartmentHubSelect
								departments={dynamicDepartments}
								hubs={dynamicHubs}
								heading="Join Aura's Priority Talent Network"
								subheading="Attach your CV and preferred location — hiring leads review network profiles before every new team kickoff."
							/>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}

export default CareersJobBoard;
