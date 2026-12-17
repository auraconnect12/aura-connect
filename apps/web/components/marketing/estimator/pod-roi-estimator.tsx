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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@workspace/ui/components/select";
import { Slider } from "@workspace/ui/components/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { BPO_SERVICES_CATALOG } from "@/components/marketing/services/services-data";
import { cn } from "@workspace/ui/lib/utils";
import type { RoiEstimatorPagePayload } from "@workspace/db";
import { NumericAddonInput } from "./numeric-addon-input";
import { UkAccountancyModeler } from "./uk-accountancy-modeler";
import {
	CURRENCY_MARKETS,
	PRACTICE_USD_MONTHLY_BENCHMARKS,
	calculateBpoCostModel,
	formatMoney,
	type CoverageScheduleId,
	type CurrencyCode,
} from "./estimator-math";

type ModelerMode = "bpo" | "uk-accountancy";
type WageInputUnit = "hourly" | "annual";

const CURRENCY_ORDER: CurrencyCode[] = ["USD", "GBP", "EUR", "CAD", "AUD", "AED"];

const COVERAGE_OPTIONS: {
	id: CoverageScheduleId;
	label: string;
	hoursLabel: string;
}[] = [
	{ id: "8/5", label: "Business Hours (8/5)", hoursLabel: "40 hrs/wk" },
	{ id: "16/5", label: "Extended (16/5)", hoursLabel: "80 hrs/wk" },
	{ id: "24/7", label: "24/7 Continuous", hoursLabel: "168 hrs/wk" },
];

const CONTACT_COVERAGE_MAP: Record<CoverageScheduleId, string> = {
	"8/5": "Business Hours (8/5)",
	"16/5": "Extended (16/5)",
	"24/7": "24/7 Follow-the-Sun",
};

function resolveSeatTier(seats: number): string {
	if (seats <= 5) return "3–5 FTE";
	if (seats <= 15) return "6–15 FTE";
	if (seats <= 50) return "16–50 FTE";
	return "50+ Enterprise";
}

export function PodRoiEstimator({
	defaultMode = "bpo",
	defaultPracticeId = "customer-experience",
	content,
}: {
	defaultMode?: ModelerMode;
	defaultPracticeId?: string;
	content?: RoiEstimatorPagePayload;
}) {
	const getPracticeMonthlyUsd = React.useCallback(
		(id: string) => {
			const override = content?.practiceRatesUsd?.[id];
			if (typeof override === "number" && override > 0) return override;
			return (
				PRACTICE_USD_MONTHLY_BENCHMARKS[id]?.monthlyUsdPerFte ??
				PRACTICE_USD_MONTHLY_BENCHMARKS["customer-experience"]!.monthlyUsdPerFte
			);
		},
		[content?.practiceRatesUsd]
	);

	const [mode, setMode] = React.useState<ModelerMode>(defaultMode);
	const [currency, setCurrency] = React.useState<CurrencyCode>("USD");
	const [practiceId, setPracticeId] = React.useState<string>(defaultPracticeId);
	const [seats, setSeats] = React.useState<number>(10);
	const [coverage, setCoverage] = React.useState<CoverageScheduleId>("8/5");

	const market = CURRENCY_MARKETS[currency];
	const practiceUsd = React.useMemo(() => {
		const base =
			PRACTICE_USD_MONTHLY_BENCHMARKS[practiceId] ??
			PRACTICE_USD_MONTHLY_BENCHMARKS["customer-experience"]!;
		return {
			...base,
			monthlyUsdPerFte: getPracticeMonthlyUsd(practiceId),
		};
	}, [practiceId, getPracticeMonthlyUsd]);

	// Explicit benchmark selection prevents "Custom" from snapping back to a preset
	const [benchmarkSelection, setBenchmarkSelection] = React.useState<string>(
		CURRENCY_MARKETS.USD.presets[1]?.id ?? "custom"
	);
	const [wageUnit, setWageUnit] = React.useState<WageInputUnit>("hourly");
	const [hourlyBaseWage, setHourlyBaseWage] = React.useState<number>(
		CURRENCY_MARKETS.USD.defaultHourlyBase
	);

	// Transparent, user-editable statutory & operational assumptions
	const [fxPerUsd, setFxPerUsd] = React.useState<number>(1.0);
	const [auraRateCustomized, setAuraRateCustomized] = React.useState<boolean>(false);
	const [auraMonthlyRatePerFte, setAuraMonthlyRatePerFte] = React.useState<number>(
		practiceUsd.monthlyUsdPerFte
	);
	const [benefitsPct, setBenefitsPct] = React.useState<number>(
		CURRENCY_MARKETS.USD.defaultBenefitsPct
	);
	const [monthlyOverheadPerSeat, setMonthlyOverheadPerSeat] = React.useState<number>(
		CURRENCY_MARKETS.USD.defaultMonthlyOverhead
	);
	const [extraPayrollPct, setExtraPayrollPct] = React.useState<number>(
		CURRENCY_MARKETS.USD.defaultExtraPayrollPct
	);
	const [onshoreNightDiffPct, setOnshoreNightDiffPct] = React.useState<number>(15);

	const [showAssumptions, setShowAssumptions] = React.useState<boolean>(false);
	const [showTaxDetails, setShowTaxDetails] = React.useState<boolean>(false);
	const [copied, setCopied] = React.useState<boolean>(false);

	const wageInputRef = React.useRef<HTMLInputElement | null>(null);

	React.useEffect(() => {
		if (typeof window === "undefined") return;
		const params = new URLSearchParams(window.location.search);
		const seatsParam = Number(params.get("seats"));
		if (Number.isFinite(seatsParam) && seatsParam >= 1 && seatsParam <= 250) {
			setSeats(Math.round(seatsParam));
		}
		const practiceParam = params.get("practice");
		if (practiceParam && BPO_SERVICES_CATALOG.some((s) => s.id === practiceParam)) {
			setPracticeId(practiceParam);
			setAuraMonthlyRatePerFte(getPracticeMonthlyUsd(practiceParam));
			setAuraRateCustomized(false);
		}
		const modeParam = params.get("mode");
		if (modeParam === "uk-accountancy" || modeParam === "bpo") {
			setMode(modeParam);
		}
	}, [getPracticeMonthlyUsd]);

	const activePractice =
		BPO_SERVICES_CATALOG.find((s) => s.id === practiceId) ?? BPO_SERVICES_CATALOG[0]!;

	const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
		const nextMarket = CURRENCY_MARKETS[nextCurrency];
		setCurrency(nextCurrency);
		setFxPerUsd(nextMarket.defaultFxPerUsd);
		setBenefitsPct(nextMarket.defaultBenefitsPct);
		setMonthlyOverheadPerSeat(nextMarket.defaultMonthlyOverhead);
		setExtraPayrollPct(nextMarket.defaultExtraPayrollPct);

		const defaultPreset = nextMarket.presets[0];
		if (defaultPreset) {
			setBenchmarkSelection(defaultPreset.id);
			setHourlyBaseWage(defaultPreset.hourlyBase);
		} else {
			setBenchmarkSelection("custom");
			setHourlyBaseWage(nextMarket.defaultHourlyBase);
		}

		setAuraRateCustomized(false);
		setAuraMonthlyRatePerFte(
			Math.round((practiceUsd.monthlyUsdPerFte * nextMarket.defaultFxPerUsd) / 10) * 10
		);
	};

	const handlePracticeChange = (nextPracticeId: string) => {
		setPracticeId(nextPracticeId);
		const nextMonthlyUsd = getPracticeMonthlyUsd(nextPracticeId);
		if (!auraRateCustomized) {
			setAuraMonthlyRatePerFte(Math.round((nextMonthlyUsd * fxPerUsd) / 10) * 10);
		}
	};

	const handleFxChange = (nextFx: number) => {
		const safeFx = Math.max(0.05, nextFx);
		setFxPerUsd(safeFx);
		if (!auraRateCustomized) {
			setAuraMonthlyRatePerFte(
				Math.round((practiceUsd.monthlyUsdPerFte * safeFx) / 10) * 10
			);
		}
	};

	const model = React.useMemo(
		() =>
			calculateBpoCostModel({
				currency,
				practiceId,
				seats,
				coverage,
				hourlyBaseWage,
				benefitsPct,
				monthlyOverheadPerSeat,
				extraPayrollPct,
				onshoreNightDiffPct,
				auraMonthlyRatePerFte,
			}),
		[
			currency,
			practiceId,
			seats,
			coverage,
			hourlyBaseWage,
			benefitsPct,
			monthlyOverheadPerSeat,
			extraPayrollPct,
			onshoreNightDiffPct,
			auraMonthlyRatePerFte,
		]
	);

	const activePreset = market.presets.find((p) => p.id === benchmarkSelection);
	const displayedWageValue =
		wageUnit === "hourly"
			? Math.round(hourlyBaseWage * 100) / 100
			: Math.round(hourlyBaseWage * market.paidHoursPerYear);

	const seatTier = resolveSeatTier(seats);
	const coverageOption =
		COVERAGE_OPTIONS.find((c) => c.id === coverage) ?? COVERAGE_OPTIONS[0]!;

	const estimateSummary = `${seats} FTE (${activePractice.title}, ${coverageOption.label}) in ${currency}: In-house loaded ${formatMoney(
		model.inHouseMonthlyTotal,
		currency
	)}/mo vs Aura ${formatMoney(model.auraMonthlyTotal, currency)}/mo (${formatMoney(
		auraMonthlyRatePerFte,
		currency
	)}/FTE) — projected ${formatMoney(model.annualSavings, currency)}/yr savings (${model.savingsPct.toFixed(
		1
	)}%)`;

	const proposalHref = `/contact?intent=roi&service=${encodeURIComponent(
		practiceId
	)}&seats=${encodeURIComponent(seatTier)}&coverage=${encodeURIComponent(
		CONTACT_COVERAGE_MAP[coverage]
	)}&estimate=${encodeURIComponent(estimateSummary)}`;

	const handleCopyBreakdown = async () => {
		const taxLines = model.statutoryTaxPerFte.items.map(
			(item) =>
				`  - ${item.label}: ${formatMoney(item.annualAmount / 12, currency)}/mo per FTE (${item.formulaNote})`
		);

		const report = [
			`AURA BPO COST & ROI AUDIT (${currency} — ${market.countryLabel})`,
			`Practice: ${activePractice.title} | Headcount: ${seats} FTE | Schedule: ${coverageOption.label}`,
			`Standard FTE Hours: ${market.hoursPerWeek}h/wk (${market.paidHoursPerYear} paid hrs/yr, ${market.productiveHoursPerYear} productive hrs/yr after ${market.paidLeaveWeeks} wks paid leave)`,
			"------------------------------------------------------------",
			`IN-HOUSE FULLY LOADED COST (PER FTE / MONTH):`,
			`  - Base Gross Wage (${formatMoney(hourlyBaseWage, currency, 2)}/hr): ${formatMoney(model.annualBaseGrossPerFte / 12, currency)}/mo`,
			...taxLines,
			`  - Benefits & Insurance (${benefitsPct}%): ${formatMoney(model.benefitsAnnualPerFte / 12, currency)}/mo`,
			`  - IT, Software & Workspace Overhead: ${formatMoney(monthlyOverheadPerSeat, currency)}/mo`,
			...(model.shiftDiffAnnualPerFte > 0
				? [
						`  - Onshore Off-Hours Shift Differential (effective ${model.effectiveShiftDiffPct.toFixed(1)}%): ${formatMoney(model.shiftDiffAnnualPerFte / 12, currency)}/mo`,
				  ]
				: []),
			`  = Total In-House Loaded / FTE: ${formatMoney(model.inHouseMonthlyPerFte, currency)}/mo (${formatMoney(model.inHouseCostPerProductiveHour, currency, 2)}/productive hr)`,
			"",
			`TOTAL TEAM COMPARISON (${seats} FTEs):`,
			`  - In-House Total: ${formatMoney(model.inHouseMonthlyTotal, currency)}/mo (${formatMoney(model.inHouseAnnualTotal, currency)}/yr)`,
			`  - Aura Dedicated Team (@ ${formatMoney(auraMonthlyRatePerFte, currency)}/FTE/mo): ${formatMoney(model.auraMonthlyTotal, currency)}/mo (${formatMoney(model.auraAnnualTotal, currency)}/yr)`,
			`  - Aura Unit Cost: ${formatMoney(model.auraCostPerProductiveHour, currency, 2)}/productive hr`,
			`  = Net Annual Savings: ${formatMoney(model.annualSavings, currency)}/yr (${model.savingsPct.toFixed(1)}% reduction)`,
		].join("\n");

		try {
			await navigator.clipboard.writeText(report);
			setCopied(true);
			setTimeout(() => setCopied(false), 2400);
		} catch {
			// Ignore clipboard errors in restricted environments
		}
	};

	const inHousePctBar = model.inHouseMonthlyTotal > 0 ? 100 : 0;
	const auraPctBar =
		model.inHouseMonthlyTotal > 0
			? Math.min(100, Math.max(4, (model.auraMonthlyTotal / model.inHouseMonthlyTotal) * 100))
			: 0;

	return (
		<section
			id="roi-estimator"
			className="w-full py-20 sm:py-24 bg-muted/25 border-t border-border/60 scroll-mt-20"
		>
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				{/* ── Header + Mode Switcher ── */}
				<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
					<div className="max-w-2xl">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							{content?.eyebrow || "Zero-Guesswork Cost & Margin Modeler"}
						</span>
						<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.22] mb-3">
							{content?.headline ||
								"Verify your exact in-house cost vs. a dedicated Aura team."}
						</h2>
						<p className="text-base text-muted-foreground leading-relaxed">
							{content?.subtext ||
								"Built on verified 2026 statutory employer payroll formulas across six currencies. Inspect every tax bracket, paid-leave hour adjustment, and retainer line item before speaking with sales."}
						</p>
					</div>
				</div>

				<Tabs
					value={mode}
					onValueChange={(val) => setMode(val as ModelerMode)}
					className="w-full"
				>
					<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
						<TabsList className="h-auto p-1 bg-card border border-border/75 rounded-xl w-full sm:w-auto flex-wrap">
							<TabsTrigger
								value="bpo"
								className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
							>
								Dedicated BPO Team Modeler
							</TabsTrigger>
							<TabsTrigger
								value="uk-accountancy"
								className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg cursor-pointer"
							>
								UK Accountancy Practice (£)
							</TabsTrigger>
						</TabsList>

						{mode === "bpo" && (
							<div
								role="group"
								aria-label="Select currency and statutory market"
								className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border/75 bg-card p-1"
							>
								{CURRENCY_ORDER.map((code) => {
									const isActive = currency === code;
									return (
										<button
											key={code}
											type="button"
											onClick={() => handleCurrencyChange(code)}
											className={cn(
												"rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer",
												isActive
													? "bg-forest text-white"
													: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
											)}
										>
											{code}
										</button>
									);
								})}
							</div>
						)}
					</div>

					{/* ── Mode 1: Multi-Currency Dedicated BPO Cost Modeler ── */}
					<TabsContent value="bpo">
						<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
							{/* Left: Controls */}
							<div className="lg:col-span-7 rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-7">
								{/* Practice Selector */}
								<div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
									<div className="sm:col-span-8 space-y-2">
										<Label htmlFor="est-practice">Service Line</Label>
										<Select
											value={practiceId}
											onValueChange={(value) => {
												if (value !== null) handlePracticeChange(value);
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
									<div className="sm:col-span-4 space-y-2">
										<Label htmlFor="est-seats-input">Headcount (FTE)</Label>
										<NumericAddonInput
											id="est-seats-input"
											ariaLabel="Exact team size in FTE"
											value={seats}
											min={3}
											max={250}
											allowDecimal={false}
											suffix="FTE"
											onValueChange={(next) =>
												setSeats(Math.max(1, Math.min(250, Math.round(next))))
											}
										/>
									</div>
								</div>

								{/* Seat Count Slider */}
								<div className="space-y-3">
									<div className="flex items-center justify-between gap-2">
										<div>
											<Label>Scale Team Headcount Slider</Label>
											<p className="text-[11px] text-muted-foreground mt-0.5">
												{market.countryLabel} standard: {market.hoursPerWeek} hrs/wk ·{" "}
												{market.paidHoursPerYear.toLocaleString()} paid hrs/yr (
												{market.productiveHoursPerYear.toLocaleString()} productive hrs after{" "}
												{market.paidLeaveWeeks} wks paid leave)
											</p>
										</div>
										<span className="font-mono text-sm font-bold text-forest-surface shrink-0">
											{seats} FTE
										</span>
									</div>
									<Slider
										aria-label="Dedicated team headcount"
										min={3}
										max={100}
										step={1}
										value={[Math.min(100, Math.max(3, seats))]}
										onValueChange={(val) => {
											const next = Array.isArray(val) ? val[0] : val;
											if (typeof next === "number") setSeats(next);
										}}
										className="py-2"
									/>
									<div className="flex justify-between font-mono text-[11px] text-muted-foreground">
										<span>3 FTE Starter</span>
										<Link
											href="/capacity-planner"
											className="text-forest-surface font-semibold hover:underline"
										>
											Need exact FTEs from volume? Erlang-C &rarr;
										</Link>
										<span>100+ Enterprise</span>
									</div>
								</div>

								{/* Coverage Mode */}
								<div className="space-y-2.5">
									<div className="flex items-center justify-between gap-2">
										<Label>Coverage Schedule</Label>
										<span className="font-mono text-[11px] text-muted-foreground">
											Covers ~{model.concurrentSeatsCovered} concurrent seats (
											{model.weeklyCoverageHours}h/wk)
										</span>
									</div>
									<div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
										{COVERAGE_OPTIONS.map((option) => (
											<button
												key={option.id}
												type="button"
												onClick={() => setCoverage(option.id)}
												className={cn(
													"rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer",
													coverage === option.id
														? "border-forest bg-forest text-white"
														: "border-border/75 bg-background text-muted-foreground hover:text-foreground hover:border-foreground/30"
												)}
											>
												<span className="block text-xs font-semibold leading-tight">
													{option.label}
												</span>
												<span
													className={cn(
														"block font-mono text-[10px] mt-0.5",
														coverage === option.id ? "text-primary" : "text-muted-foreground"
													)}
												>
													{option.hoursLabel}
												</span>
											</button>
										))}
									</div>
								</div>

								{/* Local Wage Input (Preset + Fixed Custom + Hourly/Annual Toggle) */}
								<div className="space-y-3">
									<div className="flex flex-wrap items-center justify-between gap-2">
										<Label htmlFor="est-benchmark">
											Local In-House Base Wage ({market.countryLabel})
										</Label>
										<div className="inline-flex rounded-lg border border-border/75 bg-muted/35 p-0.5">
											{(["hourly", "annual"] as const).map((unit) => (
												<button
													key={unit}
													type="button"
													onClick={() => setWageUnit(unit)}
													className={cn(
														"rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
														wageUnit === unit
															? "bg-background text-foreground shadow-xs"
															: "text-muted-foreground hover:text-foreground"
													)}
												>
													{unit === "hourly" ? "Hourly" : "Annual Salary"}
												</button>
											))}
										</div>
									</div>

									<div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
										<div className="sm:col-span-8">
											<Select
												value={benchmarkSelection}
												onValueChange={(value) => {
													if (!value) return;
													setBenchmarkSelection(value);
													if (value === "custom") {
														requestAnimationFrame(() => wageInputRef.current?.focus());
														return;
													}
													const found = market.presets.find((p) => p.id === value);
													if (found) setHourlyBaseWage(found.hourlyBase);
												}}
											>
												<SelectTrigger
													id="est-benchmark"
													className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
												>
													<SelectValue>
														{benchmarkSelection === "custom"
															? `Custom (${formatMoney(displayedWageValue, currency, wageUnit === "hourly" ? 2 : 0)}${wageUnit === "hourly" ? "/hr" : "/yr"})`
															: activePreset?.label ?? "Select local benchmark"}
													</SelectValue>
												</SelectTrigger>
												<SelectContent alignItemWithTrigger={false}>
													{market.presets.map((item) => (
														<SelectItem key={item.id} value={item.id}>
															{item.label}
														</SelectItem>
													))}
													<SelectItem value="custom">Custom Wage Baseline</SelectItem>
												</SelectContent>
											</Select>
										</div>

										<div className="sm:col-span-4">
											<NumericAddonInput
												inputRef={wageInputRef}
												ariaLabel={
													wageUnit === "hourly"
														? `Custom base hourly wage in ${currency}`
														: `Custom base annual salary in ${currency}`
												}
												value={displayedWageValue}
												min={wageUnit === "hourly" ? 5 : 10000}
												max={wageUnit === "hourly" ? 250 : 500000}
												allowDecimal={wageUnit === "hourly"}
												prefix={market.symbol.trim()}
												suffix={wageUnit === "hourly" ? "/hr" : "/yr"}
												onValueChange={(nextVal) => {
													setBenchmarkSelection("custom");
													if (wageUnit === "hourly") {
														setHourlyBaseWage(nextVal);
													} else {
														setHourlyBaseWage(nextVal / market.paidHoursPerYear);
													}
												}}
											/>
										</div>
									</div>

									<p className="text-[11px] text-muted-foreground leading-relaxed">
										<span className="font-semibold text-foreground/85">Statutory rule applied:</span>{" "}
										{market.statutoryNote}
									</p>
								</div>

								{/* Expandable Assumptions & Aura Rate Editor */}
								<div className="rounded-xl border border-border/75 bg-muted/20 overflow-hidden">
									<button
										type="button"
										aria-expanded={showAssumptions}
										onClick={() => setShowAssumptions((prev) => !prev)}
										className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-muted/40 transition-colors cursor-pointer"
									>
										<div>
											<span className="font-mono text-[11px] font-bold uppercase tracking-wider text-forest-surface block">
												Customize Aura Rate, Benefits &amp; Overhead Assumptions
											</span>
											<span className="text-xs text-muted-foreground">
												Aura: {formatMoney(auraMonthlyRatePerFte, currency)}/FTE/mo · Benefits:{" "}
												{benefitsPct}% · Overhead: {formatMoney(monthlyOverheadPerSeat, currency)}
												/mo
											</span>
										</div>
										<HugeiconsIcon
											icon={ArrowDown01Icon}
											strokeWidth={2}
											className={cn(
												"size-4 text-muted-foreground transition-transform duration-200 shrink-0",
												showAssumptions && "rotate-180"
											)}
										/>
									</button>

									{showAssumptions && (
										<div className="border-t border-border/60 p-5 space-y-4 bg-background/60">
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
												<div className="space-y-1.5">
													<div className="flex items-center justify-between gap-2">
														<Label className="text-xs">Aura Monthly Rate / FTE</Label>
														{auraRateCustomized && (
															<button
																type="button"
																onClick={() => {
																	setAuraRateCustomized(false);
																	setAuraMonthlyRatePerFte(
																		Math.round((practiceUsd.monthlyUsdPerFte * fxPerUsd) / 10) *
																			10
																	);
																}}
																className="font-mono text-[10px] text-forest-surface hover:underline cursor-pointer"
															>
																Reset default
															</button>
														)}
													</div>
													<NumericAddonInput
														ariaLabel="Aura monthly retainer per specialist"
														value={auraMonthlyRatePerFte}
														min={200}
														max={25000}
														allowDecimal={false}
														prefix={market.symbol.trim()}
														suffix="/mo"
														onValueChange={(next) => {
															setAuraRateCustomized(true);
															setAuraMonthlyRatePerFte(next);
														}}
													/>
													<p className="text-[10px] text-muted-foreground">
														{practiceUsd.roleTitle} ({practiceUsd.note})
													</p>
												</div>

												<div className="space-y-1.5">
													<Label className="text-xs">IT, Software &amp; Desk Overhead / FTE</Label>
													<NumericAddonInput
														ariaLabel="Monthly IT, software, and office overhead per in-house employee"
														value={monthlyOverheadPerSeat}
														min={0}
														max={5000}
														allowDecimal={false}
														prefix={market.symbol.trim()}
														suffix="/mo"
														onValueChange={setMonthlyOverheadPerSeat}
													/>
													<p className="text-[10px] text-muted-foreground">
														Hardware, workspace, CRM seat &amp; recruiting amortized
													</p>
												</div>

												<div className="space-y-1.5">
													<Label className="text-xs">Employer Benefits &amp; Health (%)</Label>
													<NumericAddonInput
														ariaLabel="In-house employer benefits percentage"
														value={benefitsPct}
														min={0}
														max={60}
														suffix="%"
														onValueChange={setBenefitsPct}
													/>
												</div>

												<div className="space-y-1.5">
													<Label className="text-xs">{market.extraPayrollLabel} (%)</Label>
													<NumericAddonInput
														ariaLabel={market.extraPayrollLabel}
														value={extraPayrollPct}
														min={0}
														max={60}
														suffix="%"
														onValueChange={setExtraPayrollPct}
													/>
												</div>

												{coverage !== "8/5" && (
													<div className="space-y-1.5">
														<Label className="text-xs">Onshore Off-Hours Shift Diff (%)</Label>
														<NumericAddonInput
															ariaLabel="Onshore night or evening shift differential percentage"
															value={onshoreNightDiffPct}
															min={0}
															max={50}
															suffix="%"
															onValueChange={setOnshoreNightDiffPct}
														/>
														<p className="text-[10px] text-muted-foreground">
															Applied only to off-hours share ({coverage === "16/5" ? "50%" : "66.7%"})
															= {model.effectiveShiftDiffPct.toFixed(1)}% effective
														</p>
													</div>
												)}

												{currency !== "USD" && (
													<div className="space-y-1.5">
														<Label className="text-xs">FX Rate (1 USD = {currency})</Label>
														<NumericAddonInput
															ariaLabel={`Exchange rate from 1 USD to ${currency}`}
															value={fxPerUsd}
															min={0.1}
															max={100}
															prefix="1 USD ="
															suffix={currency}
															onValueChange={handleFxChange}
														/>
													</div>
												)}
											</div>
										</div>
									)}
								</div>
							</div>

							{/* Right: Live CFO Audit Forest Panel */}
							<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 flex flex-col justify-between border border-forest-surface">
								<div>
									<div className="flex items-center justify-between gap-3 mb-2">
										<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
											Net Annual Cost Savings
										</span>
										<span className="rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
											{model.savingsPct.toFixed(1)}% Reduction
										</span>
									</div>

									<div className="text-3xl sm:text-4xl font-bold font-heading tracking-[-0.005em] text-white mb-1">
										{formatMoney(model.annualSavings, currency)}
									</div>
									<span className="font-mono text-xs text-forest-muted block mb-5">
										{formatMoney(model.monthlySavings, currency)}/mo saved across {seats} FTE ·{" "}
										{coverageOption.label}
									</span>

									{/* Visual Unit Comparison Bar */}
									<div className="rounded-lg border border-white/12 bg-white/[0.03] p-4 space-y-2.5 mb-5">
										<div className="space-y-1">
											<div className="flex justify-between text-[11px] font-mono">
												<span className="text-forest-muted">In-House Loaded ({seats} FTE)</span>
												<span className="text-white font-semibold">
													{formatMoney(model.inHouseMonthlyTotal, currency)}/mo
												</span>
											</div>
											<div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
												<div
													className="h-full rounded-full bg-white/55 transition-all duration-300"
													style={{ width: `${inHousePctBar}%` }}
												/>
											</div>
										</div>
										<div className="space-y-1">
											<div className="flex justify-between text-[11px] font-mono">
												<span className="text-forest-muted">Aura Dedicated ({seats} FTE)</span>
												<span className="text-primary font-semibold">
													{formatMoney(model.auraMonthlyTotal, currency)}/mo
												</span>
											</div>
											<div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
												<div
													className="h-full rounded-full bg-primary transition-all duration-300"
													style={{ width: `${auraPctBar}%` }}
												/>
											</div>
										</div>
									</div>

									{/* Line-by-Line Audit Ledger */}
									<div className="border-y border-white/12 divide-y divide-white/12 text-xs sm:text-[13px] mb-5">
										<div className="py-2.5 flex justify-between gap-3">
											<span className="text-forest-muted">
												Base Gross Payroll ({formatMoney(hourlyBaseWage, currency, 2)}/hr)
											</span>
											<span className="font-mono font-semibold text-white shrink-0">
												{formatMoney((model.annualBaseGrossPerFte / 12) * seats, currency)}/mo
											</span>
										</div>

										<div className="py-2.5">
											<div className="flex justify-between gap-3">
												<button
													type="button"
													onClick={() => setShowTaxDetails((prev) => !prev)}
													className="inline-flex items-center gap-1.5 text-forest-muted hover:text-white transition-colors text-left cursor-pointer"
												>
													<span>Statutory Employer Taxes</span>
													<span className="font-mono text-[10px] text-primary underline underline-offset-2">
														{showTaxDetails ? "hide math" : "see math"}
													</span>
												</button>
												<span className="font-mono font-semibold text-white shrink-0">
													+
													{formatMoney(
														(model.statutoryTaxPerFte.totalAnnualTax / 12) * seats,
														currency
													)}
													/mo
												</span>
											</div>
											{showTaxDetails && (
												<div className="mt-2 space-y-1 pl-3 border-l border-white/15 text-[11px] font-mono text-forest-muted">
													{model.statutoryTaxPerFte.items.map((item) => (
														<div key={item.label} className="flex justify-between gap-2">
															<span>{item.label}</span>
															<span className="text-white/90 shrink-0">
																{formatMoney((item.annualAmount / 12) * seats, currency)}/mo
															</span>
														</div>
													))}
												</div>
											)}
										</div>

										<div className="py-2.5 flex justify-between gap-3">
											<span className="text-forest-muted">
												Benefits, Overhead{model.shiftDiffAnnualPerFte > 0 ? " & Shift Diff" : ""}
											</span>
											<span className="font-mono font-semibold text-white shrink-0">
												+
												{formatMoney(
													((model.benefitsAnnualPerFte +
														model.overheadAnnualPerFte +
														model.shiftDiffAnnualPerFte) /
														12) *
														seats,
													currency
												)}
												/mo
											</span>
										</div>

										<div className="py-2.5 flex justify-between gap-3">
											<span className="text-forest-muted">Cost / Productive Hour</span>
											<span className="font-mono font-semibold text-white shrink-0">
												{formatMoney(model.inHouseCostPerProductiveHour, currency, 2)} vs{" "}
												<span className="text-primary">
													{formatMoney(model.auraCostPerProductiveHour, currency, 2)}
												</span>
											</span>
										</div>

										<div className="py-2.5 flex justify-between gap-3">
											<span className="text-forest-muted">Pod Leadership &amp; QA</span>
											<span className="font-semibold text-white text-right">
												{model.teamLeadCount} Lead · {model.qaAllocationLabel}
											</span>
										</div>

										<div className="py-2.5 flex justify-between gap-3">
											<span className="text-forest-muted">Est. Go-Live Window</span>
											<span className="font-mono font-semibold text-primary">
												{activePractice.deploymentWindow}
											</span>
										</div>
									</div>

									<p className="text-[11px] text-forest-muted/80 leading-relaxed mb-5">
										Transparent unit math: Aura rate ({formatMoney(auraMonthlyRatePerFte, currency)}
										/FTE/mo) never scales artificially with your local wage.
									</p>
								</div>

								<div className="space-y-2.5">
									<button
										type="button"
										onClick={handleCopyBreakdown}
										className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/18 bg-white/[0.04] px-5 py-2.5 text-xs font-mono font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
									>
										<HugeiconsIcon
											icon={copied ? CheckmarkCircle02Icon : Copy01Icon}
											strokeWidth={2}
											className="size-4 text-primary"
										/>
										<span>
											{copied ? "CFO Audit Breakdown Copied!" : "Copy Line-by-Line CFO Breakdown"}
										</span>
									</button>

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
					</TabsContent>

					{/* ── Mode 2: Dedicated UK Accountancy Practice Modeler (£ GBP) ── */}
					<TabsContent value="uk-accountancy">
						<UkAccountancyModeler
							defaultAuraMonthlyGbp={content?.ukAccountancyRateGbp ?? 1750}
							defaultChargeOutRateGbp={content?.ukAccountancyHourlyChargeOutGbp ?? 75}
						/>
					</TabsContent>
				</Tabs>
			</div>
		</section>
	);
}

export default PodRoiEstimator;
