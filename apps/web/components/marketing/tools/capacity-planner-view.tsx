"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	ArrowDown01Icon,
	ArrowRight01Icon,
	CheckmarkCircle02Icon,
	Copy01Icon,
} from "@hugeicons/core-free-icons";
import { Label } from "@workspace/ui/components/label";
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { NumericAddonInput } from "@/components/marketing/estimator/numeric-addon-input";
import { CtaSection } from "@/components/marketing/home/cta-section";
import type { CapacityPlannerPagePayload } from "@workspace/db";
import { cn } from "@workspace/ui/lib/utils";
import {
	calculate24HourCapacityPlan,
	calculateIntervalErlangC,
	type ArrivalPatternId,
	type ChannelPresetId,
	type OperatingHoursPresetId,
} from "@/lib/tools/erlang-c";

const CHANNEL_PRESETS: {
	id: ChannelPresetId;
	label: string;
	serviceId: string;
	handleSeconds: number;
	acwSeconds: number;
	concurrency: number;
	targetSlaPct: number;
	targetAnswerSeconds: number;
	dailyVolume: number;
	intervalVolume: number;
}[] = [
	{
		id: "voice",
		label: "Inbound Voice",
		serviceId: "customer-experience",
		handleSeconds: 240,
		acwSeconds: 60,
		concurrency: 1,
		targetSlaPct: 80,
		targetAnswerSeconds: 20,
		dailyVolume: 900,
		intervalVolume: 120,
	},
	{
		id: "live-chat",
		label: "Live Chat",
		serviceId: "customer-experience",
		handleSeconds: 360,
		acwSeconds: 45,
		concurrency: 2,
		targetSlaPct: 85,
		targetAnswerSeconds: 30,
		dailyVolume: 1400,
		intervalVolume: 160,
	},
	{
		id: "email-tickets",
		label: "Tier-2 Tech / Tickets",
		serviceId: "technical-support",
		handleSeconds: 540,
		acwSeconds: 90,
		concurrency: 1,
		targetSlaPct: 90,
		targetAnswerSeconds: 180,
		dailyVolume: 450,
		intervalVolume: 65,
	},
];

type PlannerMode = "24h-roster" | "interval-stress";

export function CapacityPlannerView({
	content,
}: {
	content?: CapacityPlannerPagePayload;
}) {
	const channelPresets = React.useMemo(
		() =>
			content?.channelPresets?.length
				? content.channelPresets
				: CHANNEL_PRESETS,
		[content?.channelPresets]
	);
	const firstPreset = channelPresets[0] ?? CHANNEL_PRESETS[0]!;

	const [mode, setMode] = React.useState<PlannerMode>("24h-roster");
	const [channelId, setChannelId] = React.useState<ChannelPresetId>(
		firstPreset.id
	);
	const [operatingWindow, setOperatingWindow] =
		React.useState<OperatingHoursPresetId>("8h");
	const [arrivalPattern, setArrivalPattern] =
		React.useState<ArrivalPatternId>("business-peak");

	const [dailyVolume, setDailyVolume] = React.useState<number>(
		firstPreset.dailyVolume
	);
	const [intervalVolume, setIntervalVolume] = React.useState<number>(
		firstPreset.intervalVolume
	);
	const [operatingDaysPerWeek, setOperatingDaysPerWeek] = React.useState<number>(5);
	const [fteWeeklyHours, setFteWeeklyHours] = React.useState<number>(40);

	const [handleSeconds, setHandleSeconds] = React.useState<number>(
		firstPreset.handleSeconds
	);
	const [acwSeconds, setAcwSeconds] = React.useState<number>(
		firstPreset.acwSeconds
	);
	const [concurrency, setConcurrency] = React.useState<number>(
		firstPreset.concurrency
	);
	const [targetSlaPct, setTargetSlaPct] = React.useState<number>(
		firstPreset.targetSlaPct
	);
	const [targetAnswerSeconds, setTargetAnswerSeconds] = React.useState<number>(
		firstPreset.targetAnswerSeconds
	);
	const [maxOccupancyPct, setMaxOccupancyPct] = React.useState<number>(
		content?.defaultMaxOccupancyPct ?? 85
	);
	const [shrinkagePct, setShrinkagePct] = React.useState<number>(
		content?.defaultShrinkagePct ?? 25
	);

	const [hoveredHour, setHoveredHour] = React.useState<number | null>(null);
	const [showEquations, setShowEquations] = React.useState<boolean>(false);
	const [copied, setCopied] = React.useState<boolean>(false);

	const activeChannel =
		channelPresets.find((c) => c.id === channelId) ?? firstPreset;

	const applyChannelPreset = (id: ChannelPresetId) => {
		const p = channelPresets.find((c) => c.id === id);
		if (!p) return;
		setChannelId(id);
		setHandleSeconds(p.handleSeconds);
		setAcwSeconds(p.acwSeconds);
		setConcurrency(p.concurrency);
		setTargetSlaPct(p.targetSlaPct);
		setTargetAnswerSeconds(p.targetAnswerSeconds);
		setDailyVolume(p.dailyVolume);
		setIntervalVolume(p.intervalVolume);
	};

	const dayPlan = React.useMemo(
		() =>
			calculate24HourCapacityPlan({
				dailyVolume,
				operatingDaysPerWeek,
				operatingWindow,
				arrivalPattern,
				handleSeconds,
				acwSeconds,
				concurrency,
				targetSlaPct,
				targetAnswerSeconds,
				maxOccupancyPct,
				shrinkagePct,
				fteWeeklyHours,
			}),
		[
			dailyVolume,
			operatingDaysPerWeek,
			operatingWindow,
			arrivalPattern,
			handleSeconds,
			acwSeconds,
			concurrency,
			targetSlaPct,
			targetAnswerSeconds,
			maxOccupancyPct,
			shrinkagePct,
			fteWeeklyHours,
		]
	);

	const singleInterval = React.useMemo(
		() =>
			calculateIntervalErlangC({
				volume: intervalVolume,
				intervalSeconds: 3600,
				handleSeconds,
				acwSeconds,
				concurrency,
				targetSlaPct,
				targetAnswerSeconds,
				maxOccupancyPct,
				shrinkagePct,
			}),
		[
			intervalVolume,
			handleSeconds,
			acwSeconds,
			concurrency,
			targetSlaPct,
			targetAnswerSeconds,
			maxOccupancyPct,
			shrinkagePct,
		]
	);

	// Sensitivity curve around optimal raw agents in single-interval stress mode
	const sensitivityRows = React.useMemo(() => {
		const opt = Math.max(1, singleInterval.rawAgentsNeeded);
		const erlangs = singleInterval.trafficIntensityErlangs;
		const effAht = singleInterval.effectiveAhtSeconds;
		const minStart = Math.max(Math.floor(erlangs) + 1, opt - 2);
		const rows: {
			rawAgents: number;
			scheduledAgents: number;
			slaPct: number;
			asaSec: number;
			occPct: number;
			isOptimal: boolean;
		}[] = [];

		for (let n = minStart; n <= opt + 2; n++) {
			// Exact Erlang-C evaluation at fixed n
			let invB = 1.0;
			for (let k = 1; k <= n; k++) invB = 1.0 + (k / Math.max(0.001, erlangs)) * invB;
			const b = erlangs <= 0 ? 0 : 1.0 / invB;
			const pw = erlangs <= 0 ? 0 : Math.min(1, Math.max(0, (n * b) / (n - erlangs * (1 - b))));
			const sl =
				erlangs <= 0
					? 100
					: Math.max(
							0,
							Math.min(100, (1 - pw * Math.exp((-(n - erlangs) * targetAnswerSeconds) / effAht)) * 100)
					  );
			const asa = erlangs <= 0 ? 0 : pw * (effAht / (n - erlangs));
			const occ = (erlangs / n) * 100;
			const sched = Math.ceil(n / (1 - Math.min(0.65, shrinkagePct / 100)));
			rows.push({
				rawAgents: n,
				scheduledAgents: sched,
				slaPct: sl,
				asaSec: asa,
				occPct: occ,
				isOptimal: n === opt,
			});
		}
		return rows;
	}, [singleInterval, targetAnswerSeconds, shrinkagePct]);

	const maxScheduledBar = Math.max(
		1,
		...dayPlan.hourly.map((h) => h.scheduledAgentsCeil)
	);
	const inspectedHour =
		hoveredHour !== null
			? dayPlan.hourly.find((h) => h.hour === hoveredHour) ?? null
			: dayPlan.hourly.find((h) => h.hourLabel === dayPlan.peakHourLabel) ?? null;

	const recommendedFtes =
		mode === "24h-roster"
			? Math.max(3, dayPlan.recommendedFtesCeil)
			: Math.max(3, singleInterval.scheduledAgentsCeil);

	const roiHref = `/services?seats=${recommendedFtes}&practice=${encodeURIComponent(
		activeChannel.serviceId
	)}#roi-estimator`;

	const proposalSummary = `Erlang-C WFM Scope (${activeChannel.label}): ${
		mode === "24h-roster"
			? `${dailyVolume}/day (${operatingWindow}, ${operatingDaysPerWeek}d/wk)`
			: `${intervalVolume}/hr peak interval`
	}, AHT ${handleSeconds + acwSeconds}s (Concurrency ${concurrency}), Target ${targetSlaPct}% in ${targetAnswerSeconds}s, Shrinkage ${shrinkagePct}%, Max Occ ${maxOccupancyPct}% -> ${recommendedFtes} Recommended FTEs.`;

	const contactHref = `/contact?intent=proposal&service=${encodeURIComponent(
		activeChannel.serviceId
	)}&coverage=${encodeURIComponent(
		operatingWindow === "8h"
			? "Business Hours (8/5)"
			: operatingWindow === "16h"
				? "Extended (16/5)"
				: "24/7 Follow-the-Sun"
	)}&estimate=${encodeURIComponent(proposalSummary)}`;

	const handleCopyReport = async () => {
		const lines = [
			`AURA ERLANG-C WORKFORCE CAPACITY REPORT (${activeChannel.label.toUpperCase()})`,
			`--------------------------------------------------------------------`,
			`Handle + ACW Time: ${handleSeconds}s + ${acwSeconds}s = ${handleSeconds + acwSeconds}s (Concurrency: ${concurrency}x -> Effective AHT ${Math.round(singleInterval.effectiveAhtSeconds)}s)`,
			`Target Service Level: ${targetSlaPct}% answered within ${targetAnswerSeconds}s`,
			`Guardrails: Max Occupancy ${maxOccupancyPct}% | Shrinkage ${shrinkagePct}%`,
			"",
			...(mode === "24h-roster"
				? [
						`Mode: 24-Hour Curve & Weekly Roster (${operatingWindow}, ${operatingDaysPerWeek} days/wk)`,
						`Daily Volume: ${dailyVolume.toLocaleString()} contacts`,
						`Peak Hour (${dayPlan.peakHourLabel}): ${Math.round(dayPlan.peakHourVolume)} contacts -> ${dayPlan.peakErlangs.toFixed(2)} Erlangs`,
						`Peak Interval Raw Agents: ${dayPlan.peakRawAgents} | Scheduled w/ Shrinkage: ${dayPlan.peakScheduledAgents}`,
						`Daily Productive Agent-Hours: ${dayPlan.dailyRawAgentHours.toFixed(1)} hrs`,
						`Daily Scheduled Paid Hours: ${dayPlan.dailyScheduledAgentHours.toFixed(1)} hrs`,
						`Weekly Scheduled Hours: ${dayPlan.weeklyScheduledAgentHours.toFixed(1)} hrs`,
						`Exact Weekly FTEs Required (@ ${fteWeeklyHours}h/wk): ${dayPlan.recommendedFtesExact.toFixed(2)} FTE -> ${dayPlan.recommendedFtesCeil} Roster FTEs`,
						`Weighted Daily SLA Achieved: ${dayPlan.weightedAvgSlaPct.toFixed(1)}% | Weighted ASA: ${dayPlan.weightedAvgAsaSeconds.toFixed(1)}s`,
				  ]
				: [
						`Mode: Single Peak Hour Stress Test (${intervalVolume} contacts/hr)`,
						`Traffic Intensity: ${singleInterval.trafficIntensityErlangs.toFixed(2)} Erlangs`,
						`Raw Agents Required: ${singleInterval.rawAgentsNeeded} (Binding: ${singleInterval.bindingConstraint.toUpperCase()})`,
						`Scheduled w/ ${shrinkagePct}% Shrinkage: ${singleInterval.scheduledAgentsExact.toFixed(2)} -> ${singleInterval.scheduledAgentsCeil} Agents`,
						`Achieved SLA: ${singleInterval.achievedSlaPct.toFixed(2)}% | ASA: ${singleInterval.averageSpeedOfAnswerSeconds.toFixed(1)}s | Wait Prob: ${singleInterval.probabilityOfWaitPct.toFixed(1)}% | Occupancy: ${singleInterval.occupancyPct.toFixed(1)}%`,
				  ]),
		].join("\n");

		try {
			await navigator.clipboard.writeText(lines);
			setCopied(true);
			setTimeout(() => setCopied(false), 2400);
		} catch {
			// Ignore clipboard failures in restricted environments
		}
	};

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Architectural Hero Header ── */}
			<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-14 sm:pb-16 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
						<div className="max-w-3xl">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
								{content?.eyebrow || "Workforce Engineering · Erlang-C"}
							</span>
							<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
								{content?.headline ||
									"Calculate exact headcount from queuing math—zero seat padding."}
							</h1>
							<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
								{content?.subtext ||
									"Most outsourcing vendors inflate staffing quotes behind opaque spreadsheets. Model your exact traffic load in Erlangs, handle time, shrinkage, and occupancy caps across a 24-hour arrival curve."}
							</p>
						</div>

						<div className="flex flex-wrap items-center gap-3 shrink-0">
							<Link
								href="/services#roi-estimator"
								className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors"
							>
								<span>Cost &amp; ROI Modeler</span>
							</Link>
							<Link
								href="/security"
								className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
							>
								<span>Security &amp; Trust Center</span>
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* ── 2. Interactive Erlang-C Workspace ── */}
			<section className="w-full py-16 sm:py-20 bg-muted/25 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					{/* Top Controls Bar: Mode & Channel Presets */}
					<div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
						<Tabs
							value={mode}
							onValueChange={(val) => setMode(val as PlannerMode)}
							className="w-auto"
						>
							<TabsList className="h-auto p-1 bg-card border border-border/75 rounded-xl flex-wrap">
								<TabsTrigger
									value="24h-roster"
									className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
								>
									24-Hour Curve &amp; Weekly FTEs
								</TabsTrigger>
								<TabsTrigger
									value="interval-stress"
									className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
								>
									Peak Hour Stress Test (±2 Agents)
								</TabsTrigger>
							</TabsList>
						</Tabs>

						<div
							role="group"
							aria-label="Channel preset"
							className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border/75 bg-card p-1"
						>
							{channelPresets.map((preset) => (
								<button
									key={preset.id}
									type="button"
									onClick={() => applyChannelPreset(preset.id)}
									className={cn(
										"rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer",
										channelId === preset.id
											? "bg-forest text-white"
											: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
									)}
								>
									{preset.label}
								</button>
							))}
						</div>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
						{/* ── Left Column: Queuing & WFM Inputs ── */}
						<div className="lg:col-span-7 rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-6">
							{mode === "24h-roster" ? (
								<>
									<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
										<div className="space-y-1.5">
											<Label htmlFor="wfm-daily-vol">Daily Volume</Label>
											<NumericAddonInput
												id="wfm-daily-vol"
												ariaLabel="Total daily contact volume"
												value={dailyVolume}
												min={10}
												max={100000}
												allowDecimal={false}
												suffix="/day"
												onValueChange={setDailyVolume}
											/>
										</div>

										<div className="space-y-1.5">
											<Label htmlFor="wfm-days">Operating Days / Wk</Label>
											<NumericAddonInput
												id="wfm-days"
												ariaLabel="Operating days per week"
												value={operatingDaysPerWeek}
												min={1}
												max={7}
												allowDecimal={false}
												suffix="days"
												onValueChange={(n) =>
													setOperatingDaysPerWeek(Math.max(1, Math.min(7, Math.round(n))))
												}
											/>
										</div>

										<div className="space-y-1.5">
											<Label htmlFor="wfm-fte-hrs">Standard FTE Week</Label>
											<NumericAddonInput
												id="wfm-fte-hrs"
												ariaLabel="Standard weekly hours per full-time employee"
												value={fteWeeklyHours}
												min={20}
												max={50}
												suffix="h/wk"
												onValueChange={setFteWeeklyHours}
											/>
										</div>
									</div>

									<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
										<div className="space-y-2">
											<Label>Active Shift Window</Label>
											<div className="grid grid-cols-3 gap-2">
												{(
													[
														{ id: "8h", label: "8–9h Day" },
														{ id: "16h", label: "16h Ext" },
														{ id: "24h", label: "24/7" },
													] as const
												).map((w) => (
													<button
														key={w.id}
														type="button"
														onClick={() => setOperatingWindow(w.id)}
														className={cn(
															"rounded-lg border px-2.5 py-2.5 font-mono text-xs font-semibold transition-colors cursor-pointer",
															operatingWindow === w.id
																? "border-forest bg-forest text-white"
																: "border-border/75 bg-background text-muted-foreground hover:text-foreground"
														)}
													>
														{w.label}
													</button>
												))}
											</div>
										</div>

										<div className="space-y-2">
											<Label>Hourly Arrival Curve</Label>
											<div className="grid grid-cols-3 gap-2">
												{(
													[
														{ id: "business-peak", label: "Bimodal Peak" },
														{ id: "global-wave", label: "Global Wave" },
														{ id: "flat", label: "Uniform" },
													] as const
												).map((p) => (
													<button
														key={p.id}
														type="button"
														onClick={() => setArrivalPattern(p.id)}
														className={cn(
															"rounded-lg border px-2 py-2.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
															arrivalPattern === p.id
																? "border-forest bg-forest text-white"
																: "border-border/75 bg-background text-muted-foreground hover:text-foreground"
														)}
													>
														{p.label}
													</button>
												))}
											</div>
										</div>
									</div>
								</>
							) : (
								<div className="space-y-2">
									<Label htmlFor="wfm-interval-vol">
										Contacts Arriving in Peak Hour (60-Minute Interval)
									</Label>
									<NumericAddonInput
										id="wfm-interval-vol"
										ariaLabel="Contacts per hour in peak interval"
										value={intervalVolume}
										min={1}
										max={20000}
										allowDecimal={false}
										suffix="contacts/hr"
										onValueChange={setIntervalVolume}
									/>
								</div>
							)}

							{/* Core Erlang-C Handle Time & Concurrency */}
							<div className="border-t border-border/60 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
								<div className="space-y-1.5">
									<Label htmlFor="wfm-talk">Active Handle Time</Label>
									<NumericAddonInput
										id="wfm-talk"
										ariaLabel="Active talk or chat handle time in seconds"
										value={handleSeconds}
										min={15}
										max={3600}
										allowDecimal={false}
										suffix="sec"
										onValueChange={setHandleSeconds}
									/>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="wfm-acw">Wrap-Up / ACW</Label>
									<NumericAddonInput
										id="wfm-acw"
										ariaLabel="After-call wrap-up time in seconds"
										value={acwSeconds}
										min={0}
										max={1800}
										allowDecimal={false}
										suffix="sec"
										onValueChange={setAcwSeconds}
									/>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="wfm-conc">Concurrency Slots</Label>
									<NumericAddonInput
										id="wfm-conc"
										ariaLabel="Simultaneous contacts per specialist"
										value={concurrency}
										min={1}
										max={5}
										allowDecimal={false}
										suffix="x"
										onValueChange={(n) => setConcurrency(Math.max(1, Math.min(5, Math.round(n))))}
									/>
								</div>
							</div>

							{/* SLA, Occupancy Cap & Shrinkage */}
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
								<div className="space-y-1.5">
									<Label htmlFor="wfm-sla">Target SLA %</Label>
									<NumericAddonInput
										id="wfm-sla"
										ariaLabel="Target service level percentage"
										value={targetSlaPct}
										min={50}
										max={99}
										suffix="%"
										onValueChange={setTargetSlaPct}
									/>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="wfm-ans">Within Speed (t)</Label>
									<NumericAddonInput
										id="wfm-ans"
										ariaLabel="Target answer threshold in seconds"
										value={targetAnswerSeconds}
										min={5}
										max={3600}
										allowDecimal={false}
										suffix="sec"
										onValueChange={setTargetAnswerSeconds}
									/>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="wfm-occ">Max Occupancy</Label>
									<NumericAddonInput
										id="wfm-occ"
										ariaLabel="Maximum occupancy cap percentage"
										value={maxOccupancyPct}
										min={50}
										max={98}
										suffix="%"
										onValueChange={setMaxOccupancyPct}
									/>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="wfm-shrink">Shrinkage %</Label>
									<NumericAddonInput
										id="wfm-shrink"
										ariaLabel="Total shrinkage percentage"
										value={shrinkagePct}
										min={0}
										max={55}
										suffix="%"
										onValueChange={setShrinkagePct}
									/>
								</div>
							</div>

							{/* Expandable Formula Verification Drawer */}
							<div className="rounded-xl border border-border/75 bg-muted/20 overflow-hidden">
								<button
									type="button"
									aria-expanded={showEquations}
									onClick={() => setShowEquations((prev) => !prev)}
									className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-muted/40 transition-colors cursor-pointer"
								>
									<div>
										<span className="font-mono text-[11px] font-bold uppercase tracking-wider text-forest-surface block">
											Inspect Exact Erlang-C Queuing Equations
										</span>
										<span className="text-xs text-muted-foreground">
											Total AHT: {handleSeconds + acwSeconds}s · Effective AHT:{" "}
											{Math.round(singleInterval.effectiveAhtSeconds)}s · Peak Traffic:{" "}
											{(mode === "24h-roster"
												? dayPlan.peakErlangs
												: singleInterval.trafficIntensityErlangs
											).toFixed(2)}{" "}
											Erlangs
										</span>
									</div>
									<HugeiconsIcon
										icon={ArrowDown01Icon}
										strokeWidth={2}
										className={cn(
											"size-4 text-muted-foreground transition-transform duration-200 shrink-0",
											showEquations && "rotate-180"
										)}
									/>
								</button>

								{showEquations && (
									<div className="border-t border-border/60 p-5 bg-background/60 font-mono text-[11px] text-muted-foreground space-y-2 leading-relaxed">
										<p>
											<strong className="text-foreground">1. Traffic Load (Erlangs):</strong> A = (Volume × (Handle + ACW) / Concurrency) / 3600s
										</p>
										<p>
											<strong className="text-foreground">2. Stable Erlang-C Delay Prob:</strong> P_w(N, A) = [N · B(N, A)] / [N − A · (1 − B(N, A))]
										</p>
										<p>
											<strong className="text-foreground">3. Service Level:</strong> SL(N, A, t) = 1 − P_w(N, A) · exp(−(N − A) · t / AHT_eff)
										</p>
										<p>
											<strong className="text-foreground">4. Average Speed of Answer:</strong> ASA = P_w(N, A) · AHT_eff / (N − A)
										</p>
										<p>
											<strong className="text-foreground">5. Occupancy &amp; Shrinkage:</strong> Solve smallest N ≥ ⌊A⌋+1 where SL ≥ Target &amp; A/N ≤ MaxOcc; N_sched = N / (1 − Shrinkage).
										</p>
									</div>
								)}
							</div>
						</div>

						{/* ── Right Column: Forest Erlang-C Output Panel ── */}
						<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 flex flex-col justify-between border border-forest-surface">
							<div>
								<div className="flex items-center justify-between gap-3 mb-2">
									<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
										{mode === "24h-roster"
											? "Required Weekly Roster"
											: "Required Peak Interval Staffing"}
									</span>
									<span className="rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
										{mode === "24h-roster"
											? dayPlan.peakBindingConstraint === "occupancy"
												? "Occupancy Capped"
												: "SLA Governed"
											: singleInterval.bindingConstraint === "occupancy"
												? "Occupancy Capped"
												: "SLA Governed"}
									</span>
								</div>

								<div className="text-3xl sm:text-4xl font-bold font-heading tracking-[-0.005em] text-white mb-1">
									{mode === "24h-roster"
										? `${dayPlan.recommendedFtesCeil} FTEs`
										: `${singleInterval.scheduledAgentsCeil} Agents`}
								</div>
								<span className="font-mono text-xs text-forest-muted block mb-6">
									{mode === "24h-roster"
										? `Exact math: ${dayPlan.recommendedFtesExact.toFixed(2)} FTE (${dayPlan.weeklyScheduledAgentHours.toFixed(0)} paid hrs/wk ÷ ${fteWeeklyHours}h)`
										: `${singleInterval.rawAgentsNeeded} raw seat-agents ÷ (1 − ${shrinkagePct}% shrinkage) = ${singleInterval.scheduledAgentsExact.toFixed(2)}`}
								</span>

								<div className="border-y border-white/12 divide-y divide-white/12 text-xs sm:text-[13px] mb-5">
									{mode === "24h-roster" ? (
										<>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Peak Hour ({dayPlan.peakHourLabel}) Load</span>
												<span className="font-mono font-semibold text-white">
													{Math.round(dayPlan.peakHourVolume)} contacts · {dayPlan.peakErlangs.toFixed(1)} Erlangs
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Peak Interval Staffing</span>
												<span className="font-mono font-semibold text-primary">
													{dayPlan.peakRawAgents} raw &rarr; {dayPlan.peakScheduledAgents} scheduled
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Daily Productive / Scheduled Hrs</span>
												<span className="font-mono font-semibold text-white">
													{dayPlan.dailyRawAgentHours.toFixed(0)}h &rarr;{" "}
													{dayPlan.dailyScheduledAgentHours.toFixed(0)}h
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Weighted Achieved SLA</span>
												<span className="font-mono font-semibold text-primary">
													{dayPlan.weightedAvgSlaPct.toFixed(1)}% (Target {targetSlaPct}%)
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Weighted Avg Speed of Answer</span>
												<span className="font-mono font-semibold text-white">
													{dayPlan.weightedAvgAsaSeconds.toFixed(1)} sec
												</span>
											</div>
										</>
									) : (
										<>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Traffic Intensity (Erlangs)</span>
												<span className="font-mono font-semibold text-white">
													{singleInterval.trafficIntensityErlangs.toFixed(2)} E
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Achieved SLA (&le;{targetAnswerSeconds}s)</span>
												<span className="font-mono font-semibold text-primary">
													{singleInterval.achievedSlaPct.toFixed(2)}%
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Average Speed of Answer (ASA)</span>
												<span className="font-mono font-semibold text-white">
													{singleInterval.averageSpeedOfAnswerSeconds.toFixed(1)} sec
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Probability of Immediate Queue</span>
												<span className="font-mono font-semibold text-white">
													{singleInterval.probabilityOfWaitPct.toFixed(1)}%
												</span>
											</div>
											<div className="py-3 flex justify-between gap-3">
												<span className="text-forest-muted">Resulting Agent Occupancy</span>
												<span className="font-mono font-semibold text-primary">
													{singleInterval.occupancyPct.toFixed(1)}% (Cap {maxOccupancyPct}%)
												</span>
											</div>
										</>
									)}
								</div>
							</div>

							<div className="space-y-2.5">
								<button
									type="button"
									onClick={handleCopyReport}
									className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/18 bg-white/[0.04] px-5 py-2.5 text-xs font-mono font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
								>
									<HugeiconsIcon
										icon={copied ? CheckmarkCircle02Icon : Copy01Icon}
										strokeWidth={2}
										className="size-4 text-primary"
									/>
									<span>{copied ? "Erlang-C WFM Report Copied!" : "Copy WFM Math Report"}</span>
								</button>

								<Link
									href={roiHref}
									className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
								>
									<span>Price {recommendedFtes} FTEs in Cost Modeler</span>
									<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
								</Link>

								<Link
									href={contactHref}
									className="w-full inline-flex items-center justify-center rounded-lg border border-white/18 bg-transparent px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
								>
									Send Staffing Scope to Solutions &rarr;
								</Link>
							</div>
						</div>
					</div>

					{/* ── 3. Interactive Visual Analytics Below Calculator ── */}
					{mode === "24h-roster" ? (
						<div className="mt-10 rounded-xl border border-border/75 bg-card p-6 sm:p-8">
							<div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
								<div>
									<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-1">
										Hourly Staffing Curve (00:00 – 23:00)
									</span>
									<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground">
										Hover any hour to inspect exact Erlang-C headcount &amp; wait telemetry
									</h2>
								</div>
								{inspectedHour && (
									<div className="rounded-lg border border-border/75 bg-muted/35 px-4 py-2.5 font-mono text-xs flex flex-wrap items-center gap-x-4 gap-y-1">
										<span className="font-bold text-foreground">{inspectedHour.hourLabel}</span>
										<span className="text-muted-foreground">
											Vol: <strong className="text-foreground">{Math.round(inspectedHour.volume)}</strong>
										</span>
										<span className="text-muted-foreground">
											Raw: <strong className="text-foreground">{inspectedHour.rawAgents}</strong>
										</span>
										<span className="text-muted-foreground">
											Sched: <strong className="text-forest-surface">{inspectedHour.scheduledAgentsCeil}</strong>
										</span>
										<span className="text-muted-foreground">
											SLA: <strong className="text-foreground">{inspectedHour.achievedSlaPct.toFixed(1)}%</strong>
										</span>
										<span className="text-muted-foreground">
											ASA: <strong className="text-foreground">{inspectedHour.asaSeconds.toFixed(1)}s</strong>
										</span>
									</div>
								)}
							</div>

							<div className="grid grid-cols-12 md:[grid-template-columns:repeat(24,minmax(0,1fr))] gap-1.5 items-end h-52 pt-4 pb-2 border-b border-border/60">
								{dayPlan.hourly.map((pt) => {
									const heightPct = pt.isActive
										? Math.max(10, Math.round((pt.scheduledAgentsCeil / maxScheduledBar) * 100))
										: 4;
									const isHighlighted = hoveredHour === pt.hour;
									return (
										<button
											key={pt.hour}
											type="button"
											onMouseEnter={() => setHoveredHour(pt.hour)}
											onFocus={() => setHoveredHour(pt.hour)}
											aria-label={`${pt.hourLabel}: ${pt.scheduledAgentsCeil} scheduled agents, ${Math.round(pt.volume)} contacts`}
											className="group flex flex-col items-center justify-end h-full cursor-pointer focus:outline-none"
										>
											<span className="font-mono text-[10px] text-muted-foreground mb-1 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity">
												{pt.isActive ? pt.scheduledAgentsCeil : 0}
											</span>
											<div
												className={cn(
													"w-full rounded-t-sm transition-all duration-200",
													!pt.isActive
														? "bg-muted/70"
														: isHighlighted
															? "bg-primary"
															: "bg-forest hover:bg-forest-surface"
												)}
												style={{ height: `${heightPct}%` }}
											/>
										</button>
									);
								})}
							</div>
							<div className="flex justify-between font-mono text-[10px] text-muted-foreground pt-2">
								<span>00:00</span>
								<span>06:00</span>
								<span>12:00</span>
								<span>18:00</span>
								<span>23:00</span>
							</div>
						</div>
					) : (
						<div className="mt-10 rounded-xl border border-border/75 bg-card p-6 sm:p-8 overflow-x-auto">
							<div className="mb-5">
								<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-1">
									Sensitivity Matrix (±2 Agents)
								</span>
								<h2 className="text-lg sm:text-xl font-medium font-heading text-foreground">
									Why removing even 1 agent breaks SLA stability
								</h2>
							</div>
							<table className="w-full text-left border-collapse font-mono text-xs sm:text-sm">
								<thead>
									<tr className="border-y border-border/75 text-[11px] uppercase text-muted-foreground">
										<th className="py-3 px-3">Raw Agents</th>
										<th className="py-3 px-3">Scheduled (w/ Shrinkage)</th>
										<th className="py-3 px-3">Achieved SLA</th>
										<th className="py-3 px-3">Avg Wait (ASA)</th>
										<th className="py-3 px-3">Occupancy</th>
										<th className="py-3 px-3">Status</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-border/60">
									{sensitivityRows.map((row) => {
										const meetsBoth =
											row.slaPct >= targetSlaPct && row.occPct <= maxOccupancyPct;
										return (
											<tr
												key={row.rawAgents}
												className={cn(
													row.isOptimal ? "bg-primary/10 font-semibold" : ""
												)}
											>
												<td className="py-3 px-3 text-foreground">{row.rawAgents}</td>
												<td className="py-3 px-3 text-foreground">{row.scheduledAgents}</td>
												<td
													className={cn(
														"py-3 px-3",
														row.slaPct >= targetSlaPct ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"
													)}
												>
													{row.slaPct.toFixed(1)}%
												</td>
												<td className="py-3 px-3 text-foreground">{row.asaSec.toFixed(1)}s</td>
												<td
													className={cn(
														"py-3 px-3",
														row.occPct <= maxOccupancyPct ? "text-foreground" : "text-destructive"
													)}
												>
													{row.occPct.toFixed(1)}%
												</td>
												<td className="py-3 px-3">
													{row.isOptimal ? (
														<span className="rounded bg-forest px-2 py-0.5 text-[11px] text-primary">
															Optimal Target
														</span>
													) : meetsBoth ? (
														<span className="text-muted-foreground">Buffer Headcount</span>
													) : (
														<span className="text-destructive">SLA / Burnout Breach</span>
													)}
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
					)}
				</div>
			</section>

			<CtaSection />
		</div>
	);
}
