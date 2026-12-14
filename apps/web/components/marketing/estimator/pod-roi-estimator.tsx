"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@workspace/ui/components/select";
import { Slider } from "@workspace/ui/components/slider";
import { BPO_SERVICES_CATALOG } from "@/components/marketing/services/services-data";
import { cn } from "@workspace/ui/lib/utils";

const COVERAGE_MODES = [
	{ label: "Business Hours (8/5)", multiplier: 1.0 },
	{ label: "Extended (16/5)", multiplier: 1.05 },
	{ label: "24/7 Follow-the-Sun", multiplier: 1.12 },
] as const;

const BENCHMARK_PRESETS = [
	{ label: "$28/hr — Regional / Mid-Market Support", rate: 28 },
	{ label: "$45/hr — US / UK Fully Loaded Customer Care", rate: 45 },
	{ label: "$65/hr — Technical Support or Compliance Role", rate: 65 },
] as const;

function resolveSeatTier(seats: number): string {
	if (seats <= 5) return "3–5 FTE";
	if (seats <= 15) return "6–15 FTE";
	if (seats <= 50) return "16–50 FTE";
	return "50+ Enterprise";
}

export function PodRoiEstimator() {
	const [practiceId, setPracticeId] = React.useState("customer-experience");
	const [seats, setSeats] = React.useState<number>(10);
	const [coverageLabel, setCoverageLabel] = React.useState<string>("24/7 Follow-the-Sun");
	const [baselineRate, setBaselineRate] = React.useState<number>(45);

	const activePractice =
		BPO_SERVICES_CATALOG.find((s) => s.id === practiceId) ??
		BPO_SERVICES_CATALOG[0]!;

	const coverageMultiplier =
		COVERAGE_MODES.find((c) => c.label === coverageLabel)?.multiplier ?? 1.0;

	// Standard 160 productive hours per month per Full-Time Equivalent (FTE)
	const hoursPerMonth = 160;
	const safeRate = Math.max(10, Math.min(180, Number.isFinite(baselineRate) ? baselineRate : 45));
	const inHouseMonthly = Math.round(seats * hoursPerMonth * safeRate * coverageMultiplier);
	// Dedicated global BPO teams typically reduce fully loaded operating costs by ~42%
	const auraCostRatio = 0.58;
	const auraMonthly = Math.round(inHouseMonthly * auraCostRatio);
	const annualSavings = Math.max(0, (inHouseMonthly - auraMonthly) * 12);

	const teamLeadCount = seats >= 20 ? Math.ceil(seats / 18) : 1;
	const qaAllocation = seats >= 15 ? `${Math.ceil(seats / 12)} Dedicated QA` : "Assigned QA Coach";
	const seatTier = resolveSeatTier(seats);

	const proposalHref = `/contact?intent=roi&service=${encodeURIComponent(
		practiceId
	)}&seats=${encodeURIComponent(seatTier)}&coverage=${encodeURIComponent(
		coverageLabel
	)}&estimate=${encodeURIComponent(
		`${seats} FTE (${activePractice.title}) at $${safeRate}/hr baseline — projected ~$${annualSavings.toLocaleString()}/yr savings`
	)}`;

	return (
		<section
			id="roi-estimator"
			className="w-full py-20 sm:py-24 bg-muted/25 border-t border-border/60 scroll-mt-20"
		>
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="max-w-2xl mb-12">
					<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
						Team &amp; Cost Savings Estimator
					</span>
					<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.22] mb-3">
						Estimate your dedicated team size and annual savings.
					</h2>
					<p className="text-base text-muted-foreground leading-relaxed">
						Select your service line, full-time headcount (FTE), shift coverage, and current local
						hourly cost to preview recommended management structure and send your scope directly to our team.
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
					{/* ── Left: Interactive Controls ── */}
					<div className="lg:col-span-7 rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-7">
						{/* Practice Selector */}
						<div className="space-y-2">
							<Label htmlFor="est-practice">Service Line</Label>
							<Select
								value={practiceId}
								onValueChange={(value) => {
									if (value !== null) setPracticeId(value);
								}}
							>
								<SelectTrigger
									id="est-practice"
									className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
								>
									<SelectValue>
										{activePractice.number} — {activePractice.title}
									</SelectValue>
								</SelectTrigger>
								<SelectContent alignItemWithTrigger={false}>
									{BPO_SERVICES_CATALOG.map((service) => (
										<SelectItem key={service.id} value={service.id}>
											{service.number} — {service.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{/* Seat Count Slider (@workspace/ui Slider) */}
						<div className="space-y-3">
							<div className="flex items-center justify-between gap-2">
								<div>
									<Label>Team Size (Full-Time Agents / FTE)</Label>
									<p className="text-[11px] text-muted-foreground mt-0.5">
										1 FTE = 1 dedicated full-time specialist working 160 hrs/month
									</p>
								</div>
								<span className="font-mono text-base font-bold text-forest-surface shrink-0">
									{seats} FTE
								</span>
							</div>
							<Slider
								aria-label="Dedicated team headcount"
								min={3}
								max={100}
								step={1}
								value={[seats]}
								onValueChange={(val) => {
									const next = Array.isArray(val) ? val[0] : val;
									if (typeof next === "number") setSeats(next);
								}}
								className="py-2"
							/>
							<div className="flex justify-between font-mono text-[11px] text-muted-foreground">
								<span>3 FTE Starter Team</span>
								<span>25 FTE Multi-Shift</span>
								<span>100 FTE Operations Floor</span>
							</div>
						</div>

						{/* Coverage Mode */}
						<div className="space-y-2.5">
							<Label>Coverage Schedule</Label>
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
								{COVERAGE_MODES.map((mode) => (
									<button
										key={mode.label}
										type="button"
										onClick={() => setCoverageLabel(mode.label)}
										className={cn(
											"rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer",
											coverageLabel === mode.label
												? "border-forest bg-forest text-white"
												: "border-border/75 bg-background text-muted-foreground hover:text-foreground hover:border-foreground/30"
										)}
									>
										{mode.label}
									</button>
								))}
							</div>
						</div>

						{/* Current In-House Cost Benchmark + Custom Rate */}
						<div className="space-y-2.5">
							<Label htmlFor="est-benchmark">
								Your Current In-House Hourly Cost (Salary + Taxes + Overhead)
							</Label>
							<div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
								<div className="sm:col-span-8">
									<Select
										value={
											BENCHMARK_PRESETS.some((b) => b.rate === safeRate)
												? String(safeRate)
												: "custom"
										}
										onValueChange={(value) => {
											if (value !== null && value !== "custom") {
												setBaselineRate(Number(value));
											}
										}}
									>
										<SelectTrigger
											id="est-benchmark"
											className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
										>
											<SelectValue>
												{BENCHMARK_PRESETS.find((b) => b.rate === safeRate)?.label ||
													`$${safeRate}/hr — Custom Local Benchmark`}
											</SelectValue>
										</SelectTrigger>
										<SelectContent alignItemWithTrigger={false}>
											{BENCHMARK_PRESETS.map((item) => (
												<SelectItem key={item.rate} value={String(item.rate)}>
													{item.label}
												</SelectItem>
											))}
											<SelectItem value="custom">Custom Hourly Baseline</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="sm:col-span-4 relative">
									<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
										$
									</span>
									<Input
										type="number"
										min={10}
										max={180}
										step={1}
										aria-label="Custom in-house hourly cost in USD"
										value={baselineRate}
										onChange={(e) => {
											const parsed = Number(e.target.value);
											setBaselineRate(Number.isNaN(parsed) ? 10 : parsed);
										}}
										className="h-11 pl-6 pr-11 font-mono text-sm bg-background"
									/>
									<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
										/hr
									</span>
								</div>
							</div>
							<p className="text-[11px] text-muted-foreground">
								Pick a regional benchmark or enter your exact local loaded hourly cost to tailor the estimate.
							</p>
						</div>
					</div>

					{/* ── Right: Live Output Forest Panel ── */}
					<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 flex flex-col justify-between border border-forest-surface">
						<div>
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-2">
								Projected Annual Savings
							</span>
							<div className="text-3xl sm:text-4xl font-bold font-heading tracking-[-0.005em] text-white mb-1">
								${annualSavings.toLocaleString()}
							</div>
							<span className="font-mono text-xs text-forest-muted block mb-6">
								~42% typical operating savings vs. ${safeRate}/hr in-house ({seats} FTE · {coverageLabel})
							</span>

							<div className="border-y border-white/12 divide-y divide-white/12 text-xs sm:text-sm mb-5">
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Recommended Team</span>
									<span className="font-semibold text-white">
										{seats} Specialists + {teamLeadCount} Team Lead
									</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Quality Assurance</span>
									<span className="font-semibold text-white">{qaAllocation}</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Est. Launch Window</span>
									<span className="font-mono font-semibold text-primary">
										{activePractice.deploymentWindow}
									</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Illustrative Monthly Budget</span>
									<span className="font-mono font-semibold text-white">
										${auraMonthly.toLocaleString()} / mo
									</span>
								</div>
							</div>

							<p className="text-[11px] text-forest-muted/80 leading-relaxed mb-6">
								Illustrative estimate only. Final monthly retainers are customized based on role complexity,
								language requirements, and shift schedule.
							</p>
						</div>

						<Link
							href={proposalHref}
							className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
						>
							<span>Send Estimate to Proposal Brief</span>
							<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
						</Link>
					</div>
				</div>
			</div>
		</section>
	);
}

export default PodRoiEstimator;
