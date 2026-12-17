"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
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
import { NumericAddonInput } from "./numeric-addon-input";
import {
	calculateUkPracticeModel,
	formatMoney,
} from "./estimator-math";

const UK_ROLE_PRESETS = [
	{ id: "semi-senior", label: "£35,000/yr — UK Semi-Senior Accountant (ACCA/AAT)", salary: 35000 },
	{ id: "senior", label: "£48,000/yr — UK Qualified Senior / Accounts Reviewer", salary: 48000 },
	{ id: "bookkeeper", label: "£29,000/yr — UK Bookkeeper & PAYE/RTI Specialist", salary: 29000 },
] as const;

export function UkAccountancyModeler({
	defaultAuraMonthlyGbp = 1750,
	defaultChargeOutRateGbp = 75,
}: {
	defaultAuraMonthlyGbp?: number;
	defaultChargeOutRateGbp?: number;
}) {
	const [bookkeepingClients, setBookkeepingClients] = React.useState(25);
	const [hrsPerBookkeepingMonth, setHrsPerBookkeepingMonth] = React.useState(3.0);
	const [vatClients, setVatClients] = React.useState(50);
	const [hrsPerVatQuarter, setHrsPerVatQuarter] = React.useState(2.25);
	const [yearEndPacksPerYear, setYearEndPacksPerYear] = React.useState(70);
	const [hrsPerYearEndPack, setHrsPerYearEndPack] = React.useState(8.5);
	const [sa100ReturnsPerYear, setSa100ReturnsPerYear] = React.useState(140);
	const [hrsPerSa100, setHrsPerSa100] = React.useState(2.0);
	const [payrollSchemes, setPayrollSchemes] = React.useState(30);
	const [hrsPerPayrollMonth, setHrsPerPayrollMonth] = React.useState(1.2);

	const [salaryPreset, setSalaryPreset] = React.useState<string>("semi-senior");
	const [ukOnshoreSalaryGbp, setUkOnshoreSalaryGbp] = React.useState(35000);
	const [ukPracticeOverheadMonthlyGbp, setUkPracticeOverheadMonthlyGbp] = React.useState(250);
	const [auraAccountancyMonthlyGbp, setAuraAccountancyMonthlyGbp] = React.useState(
		defaultAuraMonthlyGbp
	);
	const [chargeOutRateGbp, setChargeOutRateGbp] = React.useState(
		defaultChargeOutRateGbp
	);
	const [showAdvancedHours, setShowAdvancedHours] = React.useState(false);
	const [copied, setCopied] = React.useState(false);

	const salaryInputRef = React.useRef<HTMLInputElement | null>(null);

	const model = React.useMemo(
		() =>
			calculateUkPracticeModel({
				bookkeepingClients,
				hrsPerBookkeepingMonth,
				vatClients,
				hrsPerVatQuarter,
				yearEndPacksPerYear,
				hrsPerYearEndPack,
				sa100ReturnsPerYear,
				hrsPerSa100,
				payrollSchemes,
				hrsPerPayrollMonth,
				ukOnshoreSalaryGbp,
				ukPracticeOverheadMonthlyGbp,
				auraAccountancyMonthlyGbp,
				averageClientChargeOutHourlyGbp: chargeOutRateGbp,
			}),
		[
			bookkeepingClients,
			hrsPerBookkeepingMonth,
			vatClients,
			hrsPerVatQuarter,
			yearEndPacksPerYear,
			hrsPerYearEndPack,
			sa100ReturnsPerYear,
			hrsPerSa100,
			payrollSchemes,
			hrsPerPayrollMonth,
			ukOnshoreSalaryGbp,
			ukPracticeOverheadMonthlyGbp,
			auraAccountancyMonthlyGbp,
			chargeOutRateGbp,
		]
	);

	const seatTier =
		model.recommendedFullTimeSeats <= 5
			? "3–5 FTE"
			: model.recommendedFullTimeSeats <= 15
				? "6–15 FTE"
				: model.recommendedFullTimeSeats <= 50
					? "16–50 FTE"
					: "50+ Enterprise";

	const estimateSummary = `UK Accountancy Practice Scope: ${Math.round(
		model.totalAnnualHours
	).toLocaleString()} annual hrs (${model.recommendedFtesExact.toFixed(
		2
	)} UK FTEs @ 1,740 productive hrs/yr). Onshore £${Math.round(
		ukOnshoreSalaryGbp
	).toLocaleString()}/yr + HMRC 15% NI & 3% pension = £${Math.round(
		model.onshoreTotalAnnualCost
	).toLocaleString()}/yr vs Aura £${Math.round(
		auraAccountancyMonthlyGbp
	).toLocaleString()}/mo/FTE = £${Math.round(
		model.annualSavingsExactCapacity
	).toLocaleString()}/yr savings.`;

	const proposalHref = `/contact?intent=roi&service=uk-accountancy&seats=${encodeURIComponent(
		seatTier
	)}&coverage=${encodeURIComponent("Business Hours (8/5)")}&estimate=${encodeURIComponent(
		estimateSummary
	)}`;

	const handleCopyAudit = async () => {
		const lines = [
			"AURA UK ACCOUNTANCY PRACTICE CAPACITY & MARGIN AUDIT (£ GBP)",
			"----------------------------------------------------------",
			...model.annualHoursBreakdown.map(
				(row) => `${row.label}: ${Math.round(row.annualHours).toLocaleString()} hrs/yr`
			),
			`Total Annual Production Hours: ${Math.round(model.totalAnnualHours).toLocaleString()} hrs`,
			`UK FTE Basis (37.5h/wk less 5.6 statutory wks): 1,740 productive hrs/FTE/yr`,
			`Required Capacity: ${model.recommendedFtesExact.toFixed(2)} FTE (${model.recommendedFullTimeSeats} Dedicated Seats)`,
			"",
			`UK Onshore Base Salary: ${formatMoney(ukOnshoreSalaryGbp, "GBP")}/yr`,
			`+ HMRC Employer NI (15% > £5,000): ${formatMoney(model.onshoreEmployerNiPerFte, "GBP")}/yr`,
			`+ Auto-Enrolment Pension (3% £6,240–£50,270): ${formatMoney(model.onshorePensionPerFte, "GBP")}/yr`,
			`+ Software/Desk Overhead: ${formatMoney(ukPracticeOverheadMonthlyGbp * 12, "GBP")}/yr`,
			`= Onshore Cost/Productive Hr: ${formatMoney(model.onshoreCostPerProductiveHour, "GBP", 2)}/hr`,
			`= Aura Cost/Productive Hr (@ ${formatMoney(auraAccountancyMonthlyGbp, "GBP")}/mo): ${formatMoney(model.auraCostPerProductiveHour, "GBP", 2)}/hr`,
			"",
			`Onshore Delivery Cost (exact capacity): ${formatMoney(model.onshoreTotalAnnualCost, "GBP")}/yr`,
			`Aura Equivalent Capacity Cost: ${formatMoney(model.auraEquivalentAnnualCost, "GBP")}/yr`,
			`Net Annual Savings: ${formatMoney(model.annualSavingsExactCapacity, "GBP")}/yr (${model.savingsPct.toFixed(1)}%)`,
			`Practice Gross Margin Lift: ${model.onshoreGrossMarginPct.toFixed(1)}% -> ${model.auraGrossMarginPct.toFixed(1)}% (+${model.grossMarginGainPts.toFixed(1)} pts)`,
		].join("\n");

		try {
			await navigator.clipboard.writeText(lines);
			setCopied(true);
			setTimeout(() => setCopied(false), 2400);
		} catch {
			// Ignore clipboard failures in restricted frames
		}
	};

	const activePresetObj = UK_ROLE_PRESETS.find((p) => p.id === salaryPreset);

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
			{/* ── Left: Practice Volume & UK HMRC Statutory Inputs ── */}
			<div className="lg:col-span-7 rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-7">
				<div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-5">
					<div>
						<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-1">
							HMRC &amp; Companies House Workload
						</span>
						<h3 className="text-lg font-medium font-heading text-foreground">
							Enter recurring practice filing &amp; bookkeeping volumes
						</h3>
					</div>
					<button
						type="button"
						onClick={() => setShowAdvancedHours((prev) => !prev)}
						className="rounded-lg border border-border/80 bg-muted/35 px-3 py-1.5 font-mono text-[11px] font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
					>
						{showAdvancedHours ? "Hide Hours/Task & Fee Inputs" : "Edit Hours/Task & Fee Rates"}
					</button>
				</div>

				{/* Volume Grid */}
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
					<div className="space-y-2">
						<Label htmlFor="uk-bookkeeping">Monthly Bookkeeping Clients</Label>
						<NumericAddonInput
							id="uk-bookkeeping"
							ariaLabel="Monthly bookkeeping clients"
							value={bookkeepingClients}
							min={0}
							max={2000}
							allowDecimal={false}
							suffix="clients"
							onValueChange={setBookkeepingClients}
						/>
						<p className="text-[11px] text-muted-foreground font-mono">
							× 12 mos × {hrsPerBookkeepingMonth}h = {Math.round(bookkeepingClients * 12 * hrsPerBookkeepingMonth).toLocaleString()} hrs/yr
						</p>
					</div>

					<div className="space-y-2">
						<Label htmlFor="uk-vat">Quarterly MTD VAT Clients</Label>
						<NumericAddonInput
							id="uk-vat"
							ariaLabel="Quarterly MTD VAT clients"
							value={vatClients}
							min={0}
							max={3000}
							allowDecimal={false}
							suffix="clients"
							onValueChange={setVatClients}
						/>
						<p className="text-[11px] text-muted-foreground font-mono">
							× 4 qtrs × {hrsPerVatQuarter}h = {Math.round(vatClients * 4 * hrsPerVatQuarter).toLocaleString()} hrs/yr
						</p>
					</div>

					<div className="space-y-2">
						<Label htmlFor="uk-yearend">Year-End Ltd Packs (FRS 102/105 + CT600)</Label>
						<NumericAddonInput
							id="uk-yearend"
							ariaLabel="Annual statutory year-end accounts and CT600 packs"
							value={yearEndPacksPerYear}
							min={0}
							max={5000}
							allowDecimal={false}
							suffix="/ yr"
							onValueChange={setYearEndPacksPerYear}
						/>
						<p className="text-[11px] text-muted-foreground font-mono">
							× {hrsPerYearEndPack}h/pack = {Math.round(yearEndPacksPerYear * hrsPerYearEndPack).toLocaleString()} hrs/yr
						</p>
					</div>

					<div className="space-y-2">
						<Label htmlFor="uk-sa100">Self Assessment Returns (SA100)</Label>
						<NumericAddonInput
							id="uk-sa100"
							ariaLabel="Annual Self Assessment SA100 returns"
							value={sa100ReturnsPerYear}
							min={0}
							max={10000}
							allowDecimal={false}
							suffix="/ yr"
							onValueChange={setSa100ReturnsPerYear}
						/>
						<p className="text-[11px] text-muted-foreground font-mono">
							× {hrsPerSa100}h/return = {Math.round(sa100ReturnsPerYear * hrsPerSa100).toLocaleString()} hrs/yr
						</p>
					</div>

					<div className="space-y-2 sm:col-span-2">
						<Label htmlFor="uk-payroll">Monthly PAYE / RTI &amp; CIS Schemes</Label>
						<NumericAddonInput
							id="uk-payroll"
							ariaLabel="Monthly UK PAYE RTI and CIS schemes"
							value={payrollSchemes}
							min={0}
							max={2000}
							allowDecimal={false}
							suffix="schemes"
							onValueChange={setPayrollSchemes}
						/>
						<p className="text-[11px] text-muted-foreground font-mono">
							× 12 runs × {hrsPerPayrollMonth}h = {Math.round(payrollSchemes * 12 * hrsPerPayrollMonth).toLocaleString()} hrs/yr
						</p>
					</div>
				</div>

				{/* Editable Hours per Task & Charge-Out Rate */}
				{showAdvancedHours && (
					<div className="rounded-xl border border-border/75 bg-muted/25 p-5 space-y-4">
						<span className="font-mono text-[11px] font-bold uppercase tracking-wider text-forest-surface block">
							Transparent Hours-per-Job &amp; Charge-Out Assumptions
						</span>
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<div className="space-y-1.5">
								<Label className="text-xs">Bookkeeping (hrs/mo)</Label>
								<NumericAddonInput
									ariaLabel="Hours per bookkeeping client per month"
									value={hrsPerBookkeepingMonth}
									min={0.5}
									max={40}
									suffix="hrs"
									onValueChange={setHrsPerBookkeepingMonth}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">MTD VAT (hrs/qtr)</Label>
								<NumericAddonInput
									ariaLabel="Hours per quarterly VAT return"
									value={hrsPerVatQuarter}
									min={0.5}
									max={20}
									suffix="hrs"
									onValueChange={setHrsPerVatQuarter}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">Accounts + CT600 (hrs)</Label>
								<NumericAddonInput
									ariaLabel="Hours per year-end accounts and CT600 pack"
									value={hrsPerYearEndPack}
									min={1}
									max={40}
									suffix="hrs"
									onValueChange={setHrsPerYearEndPack}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">SA100 Return (hrs)</Label>
								<NumericAddonInput
									ariaLabel="Hours per Self Assessment SA100 return"
									value={hrsPerSa100}
									min={0.5}
									max={15}
									suffix="hrs"
									onValueChange={setHrsPerSa100}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">PAYE / CIS Run (hrs)</Label>
								<NumericAddonInput
									ariaLabel="Hours per monthly PAYE or CIS run"
									value={hrsPerPayrollMonth}
									min={0.25}
									max={15}
									suffix="hrs"
									onValueChange={setHrsPerPayrollMonth}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">Avg Client Charge-Out</Label>
								<NumericAddonInput
									ariaLabel="Average UK practice client charge-out rate per hour"
									value={chargeOutRateGbp}
									min={25}
									max={400}
									prefix="£"
									suffix="/hr"
									onValueChange={setChargeOutRateGbp}
								/>
							</div>
						</div>
					</div>
				)}

				{/* UK Onshore vs Aura Cost Basis */}
				<div className="border-t border-border/60 pt-6 space-y-5">
					<div className="space-y-2.5">
						<Label htmlFor="uk-salary-preset">
							UK Onshore Salary Benchmark (2026/27 HMRC NI + Pension Applied Automatically)
						</Label>
						<div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
							<div className="sm:col-span-7">
								<Select
									value={salaryPreset}
									onValueChange={(val) => {
										if (!val) return;
										setSalaryPreset(val);
										if (val === "custom") {
											requestAnimationFrame(() => salaryInputRef.current?.focus());
											return;
										}
										const preset = UK_ROLE_PRESETS.find((p) => p.id === val);
										if (preset) setUkOnshoreSalaryGbp(preset.salary);
									}}
								>
									<SelectTrigger
										id="uk-salary-preset"
										className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
									>
										<SelectValue>
											{salaryPreset === "custom"
												? `Custom UK Salary — £${ukOnshoreSalaryGbp.toLocaleString()}/yr`
												: activePresetObj?.label}
										</SelectValue>
									</SelectTrigger>
									<SelectContent alignItemWithTrigger={false}>
										{UK_ROLE_PRESETS.map((preset) => (
											<SelectItem key={preset.id} value={preset.id}>
												{preset.label}
											</SelectItem>
										))}
										<SelectItem value="custom">Custom UK Annual Salary (£)</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="sm:col-span-5">
								<NumericAddonInput
									inputRef={salaryInputRef}
									ariaLabel="Custom UK onshore annual salary in GBP"
									value={ukOnshoreSalaryGbp}
									min={15000}
									max={200000}
									allowDecimal={false}
									prefix="£"
									suffix="/yr"
									onValueChange={(next) => {
										setSalaryPreset("custom");
										setUkOnshoreSalaryGbp(next);
									}}
								/>
							</div>
						</div>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div className="space-y-1.5">
							<Label htmlFor="uk-overhead">UK Practice Desk, IT &amp; Software Overhead</Label>
							<NumericAddonInput
								id="uk-overhead"
								ariaLabel="UK practice monthly overhead per employee"
								value={ukPracticeOverheadMonthlyGbp}
								min={0}
								max={3000}
								allowDecimal={false}
								prefix="£"
								suffix="/mo"
								onValueChange={setUkPracticeOverheadMonthlyGbp}
							/>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="aura-uk-rate">Aura UK Accountancy FTE Retainer</Label>
							<NumericAddonInput
								id="aura-uk-rate"
								ariaLabel="Aura UK accountancy monthly rate per full-time specialist"
								value={auraAccountancyMonthlyGbp}
								min={500}
								max={8000}
								allowDecimal={false}
								prefix="£"
								suffix="/mo"
								onValueChange={setAuraAccountancyMonthlyGbp}
							/>
						</div>
					</div>

					<p className="text-[11px] font-mono text-muted-foreground leading-relaxed">
						HMRC Formula: Employer NI = 15% × max(0, Salary − £5,000) · Auto-Enrolment Pension = 3% × (£6,240–£50,270 band) · UK Productive Hours = 37.5h/wk × (52 − 5.6 statutory leave wks) = 1,740 hrs/yr.
					</p>
				</div>
			</div>

			{/* ── Right: Forest Audit Summary Panel ── */}
			<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 flex flex-col justify-between border border-forest-surface">
				<div>
					<div className="flex items-center justify-between gap-3 mb-2">
						<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
							Annual Practice Cost Savings
						</span>
						<span className="rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary">
							{model.savingsPct.toFixed(1)}% Saved
						</span>
					</div>

					<div className="text-3xl sm:text-4xl font-bold font-heading tracking-[-0.005em] text-white mb-1">
						{formatMoney(model.annualSavingsExactCapacity, "GBP")}
					</div>
					<span className="font-mono text-xs text-forest-muted block mb-6">
						{Math.round(model.totalAnnualHours).toLocaleString()} annual hrs ={" "}
						{model.recommendedFtesExact.toFixed(2)} UK FTEs ({model.recommendedFullTimeSeats} Dedicated Seats)
					</span>

					{/* Line-by-Line HMRC & Margin Audit Table */}
					<div className="border-y border-white/12 divide-y divide-white/12 text-xs sm:text-sm mb-5">
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">UK Onshore Cost / FTE (with NI &amp; Pension)</span>
							<span className="font-mono font-semibold text-white shrink-0">
								{formatMoney(model.onshoreAnnualPerFte, "GBP")}/yr
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4 text-xs">
							<span className="text-forest-muted/85 pl-3">↳ HMRC 15% NI + 3% Pension</span>
							<span className="font-mono text-forest-muted shrink-0">
								+{formatMoney(model.onshoreEmployerNiPerFte + model.onshorePensionPerFte, "GBP")}/yr
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Cost per Productive Hr (1,740h)</span>
							<span className="font-mono font-semibold text-white shrink-0">
								{formatMoney(model.onshoreCostPerProductiveHour, "GBP", 2)} vs{" "}
								<span className="text-primary">
									{formatMoney(model.auraCostPerProductiveHour, "GBP", 2)}
								</span>
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Onshore Capacity Cost</span>
							<span className="font-mono font-semibold text-white shrink-0">
								{formatMoney(model.onshoreTotalAnnualCost, "GBP")}/yr
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Aura Equivalent Capacity Cost</span>
							<span className="font-mono font-semibold text-primary shrink-0">
								{formatMoney(model.auraEquivalentAnnualCost, "GBP")}/yr
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Practice Gross Margin (@ £{chargeOutRateGbp}/hr)</span>
							<span className="font-mono font-semibold text-white shrink-0">
								{model.onshoreGrossMarginPct.toFixed(1)}% &rarr;{" "}
								<span className="text-primary">{model.auraGrossMarginPct.toFixed(1)}%</span>
							</span>
						</div>
					</div>

					<p className="text-[11px] text-forest-muted/85 leading-relaxed mb-6">
						Dedicated {model.recommendedFullTimeSeats}-seat pod retainer:{" "}
						<span className="font-mono text-white">
							{formatMoney(model.auraDedicatedPodAnnualCost, "GBP")}/yr
						</span>{" "}
						({formatMoney(model.auraDedicatedPodAnnualCost / 12, "GBP")}/mo) including Senior UK Accounts Reviewer QA &amp; UK GAAP / MTD compliance.
					</p>
				</div>

				<div className="space-y-2.5">
					<button
						type="button"
						onClick={handleCopyAudit}
						className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/18 bg-white/[0.04] px-5 py-2.5 text-xs font-mono font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
					>
						<HugeiconsIcon
							icon={copied ? CheckmarkCircle02Icon : Copy01Icon}
							strokeWidth={2}
							className="size-4 text-primary"
						/>
						<span>{copied ? "UK Practice Audit Copied!" : "Copy Client-Ready Audit Breakdown"}</span>
					</button>

					<Link
						href={proposalHref}
						className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
					>
						<span>Send UK Accountancy Scope</span>
						<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
					</Link>
				</div>
			</div>
		</div>
	);
}
