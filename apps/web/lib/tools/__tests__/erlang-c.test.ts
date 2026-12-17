import test from "node:test";
import assert from "node:assert/strict";
import {
	buildHourlyWeights,
	calculate24HourCapacityPlan,
	calculateIntervalErlangC,
	erlangB,
	erlangCProbabilityOfWait,
} from "../erlang-c";

test("Erlang-B recurrence matches exact known analytical formula for N=2, A=1", () => {
	// For N=2, A=1: B(2,1) = (1^2 / 2!) / (1 + 1 + 1/2) = 0.5 / 2.5 = 0.2
	const b = erlangB(2, 1);
	assert.ok(Math.abs(b - 0.2) < 1e-12);
});

test("Erlang-C probability of wait matches exact analytical result for N=2, A=1", () => {
	// For N=2, A=1: P_w = (2 * 0.2) / (2 - 1 * (1 - 0.2)) = 0.4 / 1.2 = 1/3
	const pw = erlangCProbabilityOfWait(2, 1);
	assert.ok(Math.abs(pw - 1 / 3) < 1e-12);
});

test("Erlang-C remains numerically stable at large traffic loads (A = 400 Erlangs)", () => {
	const pw = erlangCProbabilityOfWait(430, 400);
	assert.ok(Number.isFinite(pw));
	assert.ok(pw > 0 && pw < 1);
});

test("Standard 80/20 contact center scenario solves raw agents, SLA, ASA, and shrinkage accurately", () => {
	// 120 calls/hour, AHT = 300s (240s talk + 60s ACW) => Traffic A = (120 * 300) / 3600 = 10 Erlangs
	// Analytical Erlang-C table at A=10, AHT=300s, t=20s:
	//   N=13: Pw = 0.2853, SL = 76.64% (< 80%)
	//   N=14: Pw = 0.1741, SL = 86.66% (>= 80%), Occ = 10/14 = 71.4%
	// With 25% shrinkage: 14 / 0.75 = 18.67 => 19 scheduled agents.
	const res = calculateIntervalErlangC({
		volume: 120,
		intervalSeconds: 3600,
		handleSeconds: 240,
		acwSeconds: 60,
		concurrency: 1,
		targetSlaPct: 80,
		targetAnswerSeconds: 20,
		maxOccupancyPct: 85,
		shrinkagePct: 25,
	});

	assert.equal(res.trafficIntensityErlangs, 10);
	assert.equal(res.rawAgentsNeeded, 14);
	assert.equal(res.scheduledAgentsCeil, 19);
	assert.ok(Math.abs(res.achievedSlaPct - 86.66) < 0.05);
	assert.ok(res.occupancyPct <= 85);
	assert.equal(res.bindingConstraint, "sla");
});

test("Occupancy cap overrides SLA when low answer targets would otherwise overwork agents", () => {
	// High volume with loose SLA (e.g., 50% in 120s) but strict 75% occupancy cap:
	// A = 15 Erlangs => 15 / 0.75 = 20 raw agents minimum for occupancy even if SLA met at 17
	const res = calculateIntervalErlangC({
		volume: 180,
		intervalSeconds: 3600,
		handleSeconds: 270,
		acwSeconds: 30,
		concurrency: 1,
		targetSlaPct: 50,
		targetAnswerSeconds: 120,
		maxOccupancyPct: 75,
		shrinkagePct: 20,
	});

	assert.equal(res.trafficIntensityErlangs, 15);
	assert.equal(res.rawAgentsNeeded, 20);
	assert.equal(res.bindingConstraint, "occupancy");
});

test("24-hour arrival weights always sum strictly to 1.0 across all windows", () => {
	for (const w of ["8h", "16h", "24h"] as const) {
		for (const p of ["business-peak", "global-wave", "flat"] as const) {
			const weights = buildHourlyWeights(w, p);
			const sum = weights.reduce((a, b) => a + b, 0);
			assert.ok(Math.abs(sum - 1) < 1e-10, `Failed sum=1 for ${w}/${p}: ${sum}`);
		}
	}
});

test("24-hour simulation scales daily volume cleanly into weekly FTEs", () => {
	const plan = calculate24HourCapacityPlan({
		dailyVolume: 1000,
		operatingDaysPerWeek: 5,
		operatingWindow: "8h",
		arrivalPattern: "business-peak",
		handleSeconds: 240,
		acwSeconds: 60,
		concurrency: 1,
		targetSlaPct: 80,
		targetAnswerSeconds: 20,
		maxOccupancyPct: 85,
		shrinkagePct: 25,
		fteWeeklyHours: 40,
	});

	assert.equal(plan.activeHoursCount, 9);
	assert.ok(plan.peakRawAgents > 0);
	assert.ok(plan.recommendedFtesCeil >= plan.peakScheduledAgents);
	assert.ok(plan.weightedAvgSlaPct >= 80);
});
