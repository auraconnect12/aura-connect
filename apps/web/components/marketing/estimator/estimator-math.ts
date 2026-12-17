export type CurrencyCode = "USD" | "GBP" | "EUR" | "CAD" | "AUD" | "AED";

export type CoverageScheduleId = "8/5" | "16/5" | "24/7";

export interface WagePreset {
	id: string;
	label: string;
	hourlyBase: number;
}

export interface CurrencyMarketConfig {
	code: CurrencyCode;
	symbol: string;
	countryLabel: string;
	/** Default spot rate vs 1 USD (mid-Dec 2026 reference; user-editable). */
	defaultFxPerUsd: number;
	hoursPerWeek: number;
	paidLeaveWeeks: number;
	paidHoursPerYear: number;
	productiveHoursPerYear: number;
	defaultHourlyBase: number;
	defaultBenefitsPct: number;
	defaultMonthlyOverhead: number;
	defaultExtraPayrollPct: number;
	extraPayrollLabel: string;
	statutoryNote: string;
	presets: WagePreset[];
}

export const CURRENCY_MARKETS: Record<CurrencyCode, CurrencyMarketConfig> = {
	USD: {
		code: "USD",
		symbol: "$",
		countryLabel: "United States",
		defaultFxPerUsd: 1.0,
		hoursPerWeek: 40,
		paidLeaveWeeks: 4.4, // ~22 days PTO + Federal holidays
		paidHoursPerYear: 2080,
		productiveHoursPerYear: 1904,
		defaultHourlyBase: 26,
		defaultBenefitsPct: 12,
		defaultMonthlyOverhead: 320,
		defaultExtraPayrollPct: 1.5,
		extraPayrollLabel: "Est. State SUTA & Workers' Comp",
		statutoryNote:
			"2026 IRS FICA (6.2% Social Security up to $184,500 + 1.45% Medicare) + 0.6% FUTA on first $7,000 + editable SUTA/WC.",
		presets: [
			{ id: "us-cx", label: "$24/hr — US Customer Care Specialist", hourlyBase: 24 },
			{ id: "us-bo", label: "$26/hr — US Back-Office / Billing Specialist", hourlyBase: 26 },
			{ id: "us-sdr", label: "$30/hr — US Outbound SDR / Sales Ops", hourlyBase: 30 },
			{ id: "us-tech", label: "$38/hr — US Tier-2 Technical Engineer", hourlyBase: 38 },
		],
	},
	GBP: {
		code: "GBP",
		symbol: "£",
		countryLabel: "United Kingdom",
		defaultFxPerUsd: 0.784,
		hoursPerWeek: 37.5,
		paidLeaveWeeks: 5.6, // Statutory 28 days on 5-day week
		paidHoursPerYear: 1950,
		productiveHoursPerYear: 1740,
		defaultHourlyBase: 18,
		defaultBenefitsPct: 4,
		defaultMonthlyOverhead: 250,
		defaultExtraPayrollPct: 0,
		extraPayrollLabel: "Additional Employer Perks / Levy",
		statutoryNote:
			"2026/27 HMRC Employer Class 1 NI (15% above £5,000 threshold) + 3% Auto-Enrolment Pension (£6,240–£50,270 band).",
		presets: [
			{ id: "uk-cx", label: "£16/hr — UK CX Specialist (£31.2k/yr)", hourlyBase: 16 },
			{ id: "uk-acct", label: "£18/hr — UK Semi-Senior (£35.1k/yr)", hourlyBase: 18 },
			{ id: "uk-tech", label: "£25/hr — UK Tech / Risk Senior (£48.8k/yr)", hourlyBase: 25 },
		],
	},
	EUR: {
		code: "EUR",
		symbol: "€",
		countryLabel: "Eurozone (EU)",
		defaultFxPerUsd: 0.936,
		hoursPerWeek: 40,
		paidLeaveWeeks: 5.0, // Typical 25 working days leave/holidays
		paidHoursPerYear: 2080,
		productiveHoursPerYear: 1880,
		defaultHourlyBase: 22,
		defaultBenefitsPct: 6,
		defaultMonthlyOverhead: 280,
		defaultExtraPayrollPct: 22,
		extraPayrollLabel: "Employer Social Security Contributions",
		statutoryNote:
			"Editable local EU employer social security rate (22% Eurozone baseline) + paid leave hours adjustment.",
		presets: [
			{ id: "eu-cx", label: "€20/hr — EU Multilingual Care Specialist", hourlyBase: 20 },
			{ id: "eu-ops", label: "€24/hr — EU Finance / Compliance Ops", hourlyBase: 24 },
			{ id: "eu-tech", label: "€32/hr — EU Tier-2 Technical Specialist", hourlyBase: 32 },
		],
	},
	CAD: {
		code: "CAD",
		symbol: "C$",
		countryLabel: "Canada",
		defaultFxPerUsd: 1.446,
		hoursPerWeek: 40,
		paidLeaveWeeks: 4.0, // 20 days vacation + statutory holidays
		paidHoursPerYear: 2080,
		productiveHoursPerYear: 1920,
		defaultHourlyBase: 28,
		defaultBenefitsPct: 10,
		defaultMonthlyOverhead: 380,
		defaultExtraPayrollPct: 1.5,
		extraPayrollLabel: "Provincial Health / WSIB (Editable)",
		statutoryNote:
			"2026 CRA CPP1 (5.95% on $3.5k–$74.6k), CPP2 (4% on $74.6k–$85k), and Employer EI (2.28% up to $68.9k).",
		presets: [
			{ id: "ca-cx", label: "C$26/hr — Canada CX Specialist", hourlyBase: 26 },
			{ id: "ca-ops", label: "C$32/hr — Canada Finance & Admin", hourlyBase: 32 },
			{ id: "ca-tech", label: "C$42/hr — Canada Technical Support", hourlyBase: 42 },
		],
	},
	AUD: {
		code: "AUD",
		symbol: "A$",
		countryLabel: "Australia",
		defaultFxPerUsd: 1.562,
		hoursPerWeek: 38, // Fair Work Australia national 38-hr week
		paidLeaveWeeks: 6.0, // 4 wks annual leave + ~10 public holidays
		paidHoursPerYear: 1976,
		productiveHoursPerYear: 1748,
		defaultHourlyBase: 34,
		defaultBenefitsPct: 4,
		defaultMonthlyOverhead: 420,
		defaultExtraPayrollPct: 4.85,
		extraPayrollLabel: "State Payroll Tax & WorkCover",
		statutoryNote:
			"2026/27 Fair Work 38h week + 12.0% Superannuation Guarantee (up to A$270,830 cap) + editable State Payroll Tax.",
		presets: [
			{ id: "au-cx", label: "A$32/hr — Australia Customer Experience", hourlyBase: 32 },
			{ id: "au-ops", label: "A$38/hr — Australia Back-Office & Accounts", hourlyBase: 38 },
			{ id: "au-tech", label: "A$48/hr — Australia Technical Specialist", hourlyBase: 48 },
		],
	},
	AED: {
		code: "AED",
		symbol: "AED ",
		countryLabel: "United Arab Emirates",
		defaultFxPerUsd: 3.673, // Fixed peg to USD
		hoursPerWeek: 40,
		paidLeaveWeeks: 6.4, // 30 calendar days (~22 working days) + ~10 public holidays
		paidHoursPerYear: 2080,
		productiveHoursPerYear: 1824,
		defaultHourlyBase: 55,
		defaultBenefitsPct: 5,
		defaultMonthlyOverhead: 950, // Visa, Emirates ID, mandatory health insurance + workspace
		defaultExtraPayrollPct: 4.03, // 21/365 (~5.75%) * 70% basic salary ratio
		extraPayrollLabel: "EOSB Gratuity Accrual (21d/yr on Basic)",
		statutoryNote:
			"UAE Federal Decree-Law No. 33 of 2021 End-of-Service Gratuity accrual (21 days/yr on basic salary) + visa & medical overhead.",
		presets: [
			{ id: "ae-cx", label: "AED 48/hr — UAE Bilingual CX Specialist", hourlyBase: 48 },
			{ id: "ae-ops", label: "AED 60/hr — UAE Finance & Back-Office", hourlyBase: 60 },
			{ id: "ae-tech", label: "AED 85/hr — UAE Tier-2 Technical Ops", hourlyBase: 85 },
		],
	},
};

export const PRACTICE_USD_MONTHLY_BENCHMARKS: Record<
	string,
	{ monthlyUsdPerFte: number; roleTitle: string; note: string }
> = {
	"customer-experience": {
		monthlyUsdPerFte: 1850,
		roleTitle: "Dedicated Omnichannel CX Specialist",
		note: "Voice, chat, email & QA coaching included",
	},
	"lead-generation": {
		monthlyUsdPerFte: 2100,
		roleTitle: "Dedicated Outbound SDR Specialist",
		note: "ICP research, multi-channel outreach & CRM logging",
	},
	"technical-support": {
		monthlyUsdPerFte: 2450,
		roleTitle: "Tier 1–2 ITIL Technical Engineer",
		note: "API/SSO triage, log diagnostics & engineering packets",
	},
	"back-office-operations": {
		monthlyUsdPerFte: 1750,
		roleTitle: "Dedicated Back-Office & KYC Analyst",
		note: "Clean-desk verification, catalog & dispute triage",
	},
	"finance-operations": {
		monthlyUsdPerFte: 2250,
		roleTitle: "Finance & Reconciliation Specialist",
		note: "AP/AR, ledger close, claims & chargeback workflows",
	},
	"hr-business-support": {
		monthlyUsdPerFte: 1950,
		roleTitle: "HR & Recruitment Ops Coordinator",
		note: "Candidate screening, onboarding & payroll admin",
	},
	"digital-creative": {
		monthlyUsdPerFte: 2350,
		roleTitle: "Dedicated Brand & UI Creative Designer",
		note: "24–48h campaign creative, decks & UI systems",
	},
	"uk-accountancy": {
		monthlyUsdPerFte: 2200,
		roleTitle: "Dedicated UK GAAP / HMRC Specialist",
		note: "MTD VAT, FRS 102/105 drafts, CT600, SA100 & RTI payroll",
	},
};

export interface StatutoryBreakdownItem {
	label: string;
	annualAmount: number;
	formulaNote: string;
}

export interface StatutoryTaxResult {
	totalAnnualTax: number;
	items: StatutoryBreakdownItem[];
}

/**
 * Computes exact statutory employer payroll obligations per country for 2026/27.
 * Zero arbitrary flat percentages where statutory brackets/thresholds exist.
 */
export function calculateStatutoryEmployerTax(
	currency: CurrencyCode,
	annualGross: number,
	extraPayrollPct: number
): StatutoryTaxResult {
	const safeGross = Math.max(0, annualGross);
	const safeExtraPct = Math.max(0, Math.min(60, extraPayrollPct));
	const items: StatutoryBreakdownItem[] = [];

	switch (currency) {
		case "USD": {
			const ssTaxable = Math.min(safeGross, 184500);
			const ss = ssTaxable * 0.062;
			const medicare = safeGross * 0.0145;
			const futa = Math.min(safeGross, 7000) * 0.006;
			const suta = safeGross * (safeExtraPct / 100);
			items.push(
				{
					label: "FICA Social Security (6.2%)",
					annualAmount: ss,
					formulaNote: `6.2% on earnings up to $184,500 cap`,
				},
				{
					label: "FICA Medicare (1.45%)",
					annualAmount: medicare,
					formulaNote: `1.45% on all gross wages`,
				},
				{
					label: "FUTA Federal Unemployment (0.6%)",
					annualAmount: futa,
					formulaNote: `0.6% on first $7,000 ($42 max)`,
				}
			);
			if (suta > 0) {
				items.push({
					label: `State SUTA & Workers' Comp (${safeExtraPct}%)`,
					annualAmount: suta,
					formulaNote: `${safeExtraPct}% editable local employer estimate`,
				});
			}
			break;
		}
		case "GBP": {
			const niExcess = Math.max(0, safeGross - 5000);
			const employerNi = niExcess * 0.15;
			const pensionBand = Math.max(0, Math.min(safeGross, 50270) - 6240);
			const employerPension = safeGross >= 10000 ? pensionBand * 0.03 : 0;
			const extra = safeGross * (safeExtraPct / 100);

			items.push(
				{
					label: "UK Employer Class 1 NI (15%)",
					annualAmount: employerNi,
					formulaNote: `15.0% above £5,000 Secondary Threshold`,
				},
				{
					label: "Workplace Pension Minimum (3%)",
					annualAmount: employerPension,
					formulaNote:
						safeGross >= 10000
							? `3.0% on qualifying earnings (£6,240–£50,270)`
							: `Below £10,000 auto-enrolment trigger`,
				}
			);
			if (extra > 0) {
				items.push({
					label: `Additional Statutory / Levy (${safeExtraPct}%)`,
					annualAmount: extra,
					formulaNote: `${safeExtraPct}% editable employer add-on`,
				});
			}
			break;
		}
		case "CAD": {
			const cpp1Band = Math.max(0, Math.min(safeGross, 74600) - 3500);
			const cpp1 = cpp1Band * 0.0595;
			const cpp2Band = Math.max(0, Math.min(safeGross, 85000) - 74600);
			const cpp2 = cpp2Band * 0.04;
			const eiBand = Math.min(safeGross, 68900);
			// Official CRA employer EI rate is 1.4x the 2026 1.63% employee rate (2.282%, max C$1,572.30)
			const ei = eiBand * (0.0163 * 1.4);
			const prov = safeGross * (safeExtraPct / 100);

			items.push(
				{
					label: "CPP1 Employer (5.95%)",
					annualAmount: cpp1,
					formulaNote: `5.95% on C$3,500–C$74,600 (2026 YMPE)`,
				},
				{
					label: "CPP2 Employer (4.0%)",
					annualAmount: cpp2,
					formulaNote: `4.0% on C$74,600–C$85,000 (2026 YAMPE)`,
				},
				{
					label: "EI Employer (2.28%)",
					annualAmount: ei,
					formulaNote: `2.28% (1.4× employee rate) up to C$68,900`,
				}
			);
			if (prov > 0) {
				items.push({
					label: `Provincial Health / WSIB (${safeExtraPct}%)`,
					annualAmount: prov,
					formulaNote: `${safeExtraPct}% editable provincial burden`,
				});
			}
			break;
		}
		case "AUD": {
			const superCap = Math.min(safeGross, 270830);
			const superAmt = superCap * 0.12;
			const payrollTax = safeGross * (safeExtraPct / 100);
			items.push({
				label: "Superannuation Guarantee (12.0%)",
				annualAmount: superAmt,
				formulaNote: `12.0% up to A$270,830 max contribution base`,
			});
			if (payrollTax > 0) {
				items.push({
					label: `State Payroll Tax & WorkCover (${safeExtraPct}%)`,
					annualAmount: payrollTax,
					formulaNote: `${safeExtraPct}% editable state threshold rate`,
				});
			}
			break;
		}
		case "EUR": {
			const social = safeGross * (safeExtraPct / 100);
			items.push({
				label: `EU Employer Social Contributions (${safeExtraPct}%)`,
				annualAmount: social,
				formulaNote: `${safeExtraPct}% editable local statutory social charge`,
			});
			break;
		}
		case "AED": {
			const eosb = safeGross * (safeExtraPct / 100);
			items.push({
				label: `UAE Gratuity Accrual (${safeExtraPct}%)`,
				annualAmount: eosb,
				formulaNote: `21 days/yr on basic salary (Federal Decree-Law 33/2021)`,
			});
			break;
		}
	}

	const totalAnnualTax = items.reduce((sum, item) => sum + item.annualAmount, 0);
	return { totalAnnualTax, items };
}

export interface BpoModelInput {
	currency: CurrencyCode;
	practiceId: string;
	seats: number;
	coverage: CoverageScheduleId;
	hourlyBaseWage: number;
	benefitsPct: number;
	monthlyOverheadPerSeat: number;
	extraPayrollPct: number;
	/** Onshore off-hours / night-shift differential % applied ONLY to off-hours portion of 16/5 or 24/7. */
	onshoreNightDiffPct: number;
	/** Explicit monthly retainer per FTE for Aura in the active currency. */
	auraMonthlyRatePerFte: number;
}

export interface BpoModelOutput {
	annualBaseGrossPerFte: number;
	statutoryTaxPerFte: StatutoryTaxResult;
	benefitsAnnualPerFte: number;
	overheadAnnualPerFte: number;
	shiftDiffAnnualPerFte: number;
	effectiveShiftDiffPct: number;
	inHouseAnnualPerFte: number;
	inHouseMonthlyPerFte: number;
	inHouseMonthlyTotal: number;
	inHouseAnnualTotal: number;
	auraMonthlyPerFte: number;
	auraMonthlyTotal: number;
	auraAnnualTotal: number;
	monthlySavings: number;
	annualSavings: number;
	savingsPct: number;
	inHouseCostPerProductiveHour: number;
	auraCostPerProductiveHour: number;
	concurrentSeatsCovered: number;
	weeklyCoverageHours: number;
	teamLeadCount: number;
	qaAllocationLabel: string;
}

export function calculateBpoCostModel(input: BpoModelInput): BpoModelOutput {
	const market = CURRENCY_MARKETS[input.currency];
	const seats = Math.max(1, Math.round(input.seats));
	const safeWage = Math.max(1, input.hourlyBaseWage);
	const annualBaseGrossPerFte = safeWage * market.paidHoursPerYear;

	const statutoryTaxPerFte = calculateStatutoryEmployerTax(
		input.currency,
		annualBaseGrossPerFte,
		input.extraPayrollPct
	);

	const benefitsAnnualPerFte =
		annualBaseGrossPerFte * (Math.max(0, input.benefitsPct) / 100);
	const overheadAnnualPerFte = Math.max(0, input.monthlyOverheadPerSeat) * 12;

	// Coverage-aligned shift differential:
	// - 8/5 (40h): 0% off-hours share
	// - 16/5 (80h): 50% evening shift share -> effective = 0.5 * onshoreNightDiffPct
	// - 24/7 (168h): ~66.7% evening/night/weekend share -> effective = (2/3) * onshoreNightDiffPct
	const offHoursShare =
		input.coverage === "8/5" ? 0 : input.coverage === "16/5" ? 0.5 : 2 / 3;
	const effectiveShiftDiffPct =
		Math.max(0, input.onshoreNightDiffPct) * offHoursShare;
	const shiftDiffAnnualPerFte =
		annualBaseGrossPerFte * (effectiveShiftDiffPct / 100);

	const inHouseAnnualPerFte =
		annualBaseGrossPerFte +
		statutoryTaxPerFte.totalAnnualTax +
		benefitsAnnualPerFte +
		overheadAnnualPerFte +
		shiftDiffAnnualPerFte;

	const inHouseMonthlyPerFte = inHouseAnnualPerFte / 12;
	const inHouseMonthlyTotal = inHouseMonthlyPerFte * seats;
	const inHouseAnnualTotal = inHouseAnnualPerFte * seats;

	const auraMonthlyPerFte = Math.max(100, input.auraMonthlyRatePerFte);
	const auraMonthlyTotal = auraMonthlyPerFte * seats;
	const auraAnnualTotal = auraMonthlyTotal * 12;

	const monthlySavings = inHouseMonthlyTotal - auraMonthlyTotal;
	const annualSavings = inHouseAnnualTotal - auraAnnualTotal;
	const savingsPct =
		inHouseMonthlyTotal > 0 ? (monthlySavings / inHouseMonthlyTotal) * 100 : 0;

	const inHouseCostPerProductiveHour =
		inHouseAnnualPerFte / market.productiveHoursPerYear;
	const auraCostPerProductiveHour =
		(auraMonthlyPerFte * 12) / market.productiveHoursPerYear;

	// Real coverage math: total annual productive hours / target schedule annual hours
	const scheduleAnnualHours =
		input.coverage === "8/5"
			? market.productiveHoursPerYear
			: input.coverage === "16/5"
				? market.productiveHoursPerYear * 2
				: 8760;
	const concurrentSeatsCovered = Number(
		((seats * market.productiveHoursPerYear) / scheduleAnnualHours).toFixed(1)
	);

	const weeklyCoverageHours =
		input.coverage === "8/5" ? 40 : input.coverage === "16/5" ? 80 : 168;

	const teamLeadCount = seats >= 20 ? Math.ceil(seats / 18) : 1;
	const qaAllocationLabel =
		seats >= 15 ? `${Math.ceil(seats / 12)} Dedicated QA` : "Assigned QA Coach";

	return {
		annualBaseGrossPerFte,
		statutoryTaxPerFte,
		benefitsAnnualPerFte,
		overheadAnnualPerFte,
		shiftDiffAnnualPerFte,
		effectiveShiftDiffPct,
		inHouseAnnualPerFte,
		inHouseMonthlyPerFte,
		inHouseMonthlyTotal,
		inHouseAnnualTotal,
		auraMonthlyPerFte,
		auraMonthlyTotal,
		auraAnnualTotal,
		monthlySavings,
		annualSavings,
		savingsPct,
		inHouseCostPerProductiveHour,
		auraCostPerProductiveHour,
		concurrentSeatsCovered,
		weeklyCoverageHours,
		teamLeadCount,
		qaAllocationLabel,
	};
}

// ── UK Accountancy Practice Workload & Margin Modeler (£ GBP) ─────────────────

export interface UkPracticeWorkloadInput {
	bookkeepingClients: number;
	hrsPerBookkeepingMonth: number;
	vatClients: number;
	hrsPerVatQuarter: number;
	yearEndPacksPerYear: number;
	hrsPerYearEndPack: number;
	sa100ReturnsPerYear: number;
	hrsPerSa100: number;
	payrollSchemes: number;
	hrsPerPayrollMonth: number;
	ukOnshoreSalaryGbp: number;
	ukPracticeOverheadMonthlyGbp: number;
	auraAccountancyMonthlyGbp: number;
	averageClientChargeOutHourlyGbp: number;
}

export interface UkPracticeWorkloadOutput {
	annualHoursBreakdown: {
		label: string;
		annualHours: number;
	}[];
	totalAnnualHours: number;
	recommendedFtesExact: number;
	recommendedFullTimeSeats: number;
	onshoreAnnualPerFte: number;
	onshoreEmployerNiPerFte: number;
	onshorePensionPerFte: number;
	onshoreCostPerProductiveHour: number;
	auraCostPerProductiveHour: number;
	onshoreTotalAnnualCost: number;
	auraEquivalentAnnualCost: number;
	auraDedicatedPodAnnualCost: number;
	annualSavingsExactCapacity: number;
	savingsPct: number;
	estimatedBillableRevenue: number;
	onshoreGrossMarginPct: number;
	auraGrossMarginPct: number;
	grossMarginGainPts: number;
}

export function calculateUkPracticeModel(
	input: UkPracticeWorkloadInput
): UkPracticeWorkloadOutput {
	const uk = CURRENCY_MARKETS.GBP; // 1,740 productive hrs/yr (37.5h/wk less 5.6 wks statutory leave)

	const bookkeepingHrs =
		Math.max(0, input.bookkeepingClients) * 12 * Math.max(0, input.hrsPerBookkeepingMonth);
	const vatHrs =
		Math.max(0, input.vatClients) * 4 * Math.max(0, input.hrsPerVatQuarter);
	const yearEndHrs =
		Math.max(0, input.yearEndPacksPerYear) * Math.max(0, input.hrsPerYearEndPack);
	const sa100Hrs =
		Math.max(0, input.sa100ReturnsPerYear) * Math.max(0, input.hrsPerSa100);
	const payrollHrs =
		Math.max(0, input.payrollSchemes) * 12 * Math.max(0, input.hrsPerPayrollMonth);

	const annualHoursBreakdown = [
		{ label: "Monthly Bookkeeping & Mgmt Accounts", annualHours: bookkeepingHrs },
		{ label: "Quarterly MTD VAT Returns", annualHours: vatHrs },
		{ label: "Statutory Year-End (FRS 102/105) + CT600", annualHours: yearEndHrs },
		{ label: "Self Assessment (SA100) Filings", annualHours: sa100Hrs },
		{ label: "Monthly PAYE / RTI & CIS Runs", annualHours: payrollHrs },
	];

	const totalAnnualHours =
		bookkeepingHrs + vatHrs + yearEndHrs + sa100Hrs + payrollHrs;
	const recommendedFtesExact = totalAnnualHours / uk.productiveHoursPerYear;
	const recommendedFullTimeSeats =
		totalAnnualHours > 0 ? Math.max(1, Math.ceil(recommendedFtesExact)) : 0;

	const safeSalary = Math.max(10000, input.ukOnshoreSalaryGbp);
	const tax = calculateStatutoryEmployerTax("GBP", safeSalary, 0);
	const onshoreEmployerNiPerFte = tax.items[0]?.annualAmount ?? 0;
	const onshorePensionPerFte = tax.items[1]?.annualAmount ?? 0;
	const overheadAnnual = Math.max(0, input.ukPracticeOverheadMonthlyGbp) * 12;

	const onshoreAnnualPerFte =
		safeSalary + onshoreEmployerNiPerFte + onshorePensionPerFte + overheadAnnual;
	const onshoreCostPerProductiveHour =
		onshoreAnnualPerFte / uk.productiveHoursPerYear;

	const auraAnnualPerFte = Math.max(500, input.auraAccountancyMonthlyGbp) * 12;
	const auraCostPerProductiveHour = auraAnnualPerFte / uk.productiveHoursPerYear;

	const onshoreTotalAnnualCost = totalAnnualHours * onshoreCostPerProductiveHour;
	const auraEquivalentAnnualCost = totalAnnualHours * auraCostPerProductiveHour;
	const auraDedicatedPodAnnualCost = recommendedFullTimeSeats * auraAnnualPerFte;

	const annualSavingsExactCapacity =
		onshoreTotalAnnualCost - auraEquivalentAnnualCost;
	const savingsPct =
		onshoreTotalAnnualCost > 0
			? (annualSavingsExactCapacity / onshoreTotalAnnualCost) * 100
			: 0;

	const estimatedBillableRevenue =
		totalAnnualHours * Math.max(0, input.averageClientChargeOutHourlyGbp);
	const onshoreGrossMarginPct =
		estimatedBillableRevenue > 0
			? ((estimatedBillableRevenue - onshoreTotalAnnualCost) /
					estimatedBillableRevenue) *
				100
			: 0;
	const auraGrossMarginPct =
		estimatedBillableRevenue > 0
			? ((estimatedBillableRevenue - auraEquivalentAnnualCost) /
					estimatedBillableRevenue) *
				100
			: 0;

	return {
		annualHoursBreakdown,
		totalAnnualHours,
		recommendedFtesExact,
		recommendedFullTimeSeats,
		onshoreAnnualPerFte,
		onshoreEmployerNiPerFte,
		onshorePensionPerFte,
		onshoreCostPerProductiveHour,
		auraCostPerProductiveHour,
		onshoreTotalAnnualCost,
		auraEquivalentAnnualCost,
		auraDedicatedPodAnnualCost,
		annualSavingsExactCapacity,
		savingsPct,
		estimatedBillableRevenue,
		onshoreGrossMarginPct,
		auraGrossMarginPct,
		grossMarginGainPts: auraGrossMarginPct - onshoreGrossMarginPct,
	};
}

export function formatMoney(
	amount: number,
	currency: CurrencyCode,
	decimals = 0
): string {
	const symbol = CURRENCY_MARKETS[currency].symbol;
	const abs = Math.abs(amount);
	const formatted = abs.toLocaleString("en-US", {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	});
	return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}
