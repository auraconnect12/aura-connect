import test from "node:test";
import assert from "node:assert/strict";
import {
	calculateBpoCostModel,
	calculateStatutoryEmployerTax,
	calculateUkPracticeModel,
} from "../estimator-math";

test("UK 2026/27 Employer NI and Auto-Enrolment Pension calculate accurately", () => {
	// £40,000 salary:
	// Employer NI = 15% * (40,000 - 5,000) = 15% * 35,000 = £5,250
	// Pension = 3% * (40,000 - 6,240) = 3% * 33,760 = £1,012.80
	const res = calculateStatutoryEmployerTax("GBP", 40000, 0);
	assert.equal(Math.round(res.items[0]!.annualAmount * 100) / 100, 5250);
	assert.equal(Math.round(res.items[1]!.annualAmount * 100) / 100, 1012.8);
	assert.equal(Math.round(res.totalAnnualTax * 100) / 100, 6262.8);
});

test("UK Pension caps at £50,270 upper qualifying earnings limit", () => {
	// £70,000 salary:
	// Pension band = 50,270 - 6,240 = 44,030 * 3% = £1,320.90
	const res = calculateStatutoryEmployerTax("GBP", 70000, 0);
	assert.equal(Math.round(res.items[1]!.annualAmount * 100) / 100, 1320.9);
});

test("US 2026 FICA Social Security caps at $184,500 and FUTA caps at $7,000", () => {
	// $200,000 salary:
	// SS = 184,500 * 0.062 = $11,439
	// Medicare = 200,000 * 0.0145 = $2,900
	// FUTA = 7,000 * 0.006 = $42
	const res = calculateStatutoryEmployerTax("USD", 200000, 0);
	assert.equal(Math.round(res.items[0]!.annualAmount * 100) / 100, 11439);
	assert.equal(Math.round(res.items[1]!.annualAmount * 100) / 100, 2900);
	assert.equal(Math.round(res.items[2]!.annualAmount * 100) / 100, 42);
	assert.equal(Math.round(res.totalAnnualTax * 100) / 100, 14381);
});

test("Canada 2026 CPP1, CPP2, and EI respect statutory maximums", () => {
	// C$100,000 salary hits maxes:
	// CPP1 = (74,600 - 3,500) * 0.0595 = 4,230.45
	// CPP2 = (85,000 - 74,600) * 0.04 = 416.00
	// EI = 68,900 * (1.63% * 1.4) = 1,572.30 exact CRA 2026 max
	const res = calculateStatutoryEmployerTax("CAD", 100000, 0);
	assert.equal(Math.round(res.items[0]!.annualAmount * 100) / 100, 4230.45);
	assert.equal(Math.round(res.items[1]!.annualAmount * 100) / 100, 416);
	assert.equal(Math.round(res.items[2]!.annualAmount * 100) / 100, 1572.3);
});

test("Aura rate stays independent of client in-house salary (no artificial 0.58 ratio)", () => {
	const baseInput = {
		currency: "USD" as const,
		practiceId: "customer-experience",
		seats: 10,
		coverage: "8/5" as const,
		hourlyBaseWage: 25,
		benefitsPct: 12,
		monthlyOverheadPerSeat: 320,
		extraPayrollPct: 1.5,
		onshoreNightDiffPct: 0,
		auraMonthlyRatePerFte: 1850,
	};
	const low = calculateBpoCostModel(baseInput);
	const high = calculateBpoCostModel({ ...baseInput, hourlyBaseWage: 50 });

	assert.equal(low.auraMonthlyTotal, 18500);
	assert.equal(high.auraMonthlyTotal, 18500);
	assert.ok(high.annualSavings > low.annualSavings);
});

test("UK Accountancy workload model calculates exact hours and FTE capacity", () => {
	const res = calculateUkPracticeModel({
		bookkeepingClients: 20, // 20 * 12 * 3 = 720 hrs
		hrsPerBookkeepingMonth: 3,
		vatClients: 40, // 40 * 4 * 2.5 = 400 hrs
		hrsPerVatQuarter: 2.5,
		yearEndPacksPerYear: 50, // 50 * 8 = 400 hrs
		hrsPerYearEndPack: 8,
		sa100ReturnsPerYear: 110, // 110 * 2 = 220 hrs
		hrsPerSa100: 2,
		payrollSchemes: 0,
		hrsPerPayrollMonth: 1,
		ukOnshoreSalaryGbp: 35000,
		ukPracticeOverheadMonthlyGbp: 250,
		auraAccountancyMonthlyGbp: 1725,
		averageClientChargeOutHourlyGbp: 85,
	});
	// Total = 720 + 400 + 400 + 220 = 1,740 hrs -> exactly 1.00 UK FTE!
	assert.equal(res.totalAnnualHours, 1740);
	assert.equal(res.recommendedFtesExact, 1);
	assert.equal(res.recommendedFullTimeSeats, 1);
	assert.ok(res.auraGrossMarginPct > res.onshoreGrossMarginPct);
});
