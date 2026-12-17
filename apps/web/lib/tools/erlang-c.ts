export type ChannelPresetId = "voice" | "live-chat" | "email-tickets";
export type ArrivalPatternId = "business-peak" | "global-wave" | "flat";
export type OperatingHoursPresetId = "8h" | "16h" | "24h";

export interface ErlangCIntervalInput {
	/** Contacts arriving during the interval. */
	volume: number;
	/** Length of scheduling interval in seconds (e.g., 1800 = 30m, 3600 = 1h). */
	intervalSeconds: number;
	/** Talk / active handling seconds per contact. */
	handleSeconds: number;
	/** After-call / post-interaction wrap-up seconds per contact. */
	acwSeconds: number;
	/** Simultaneous interactions handled per specialist (1 for Voice, 1–4 for Chat). */
	concurrency: number;
	/** Target % of contacts answered within targetAnswerSeconds (e.g., 80). */
	targetSlaPct: number;
	/** Target answer speed threshold t in seconds (e.g., 20). */
	targetAnswerSeconds: number;
	/** Maximum allowed agent occupancy % to prevent burnout (e.g., 85). */
	maxOccupancyPct: number;
	/** Off-queue shrinkage % (breaks, coaching, QA, PTO/absenteeism, e.g., 25). */
	shrinkagePct: number;
}

export interface ErlangCIntervalResult {
	trafficIntensityErlangs: number;
	effectiveAhtSeconds: number;
	rawAgentsNeeded: number;
	scheduledAgentsExact: number;
	scheduledAgentsCeil: number;
	probabilityOfWaitPct: number;
	achievedSlaPct: number;
	averageSpeedOfAnswerSeconds: number;
	occupancyPct: number;
	bindingConstraint: "sla" | "occupancy" | "idle";
}

/**
 * Computes Erlang-B blocking probability iteratively (100% immune to factorial overflow
 * even at traffic intensities A > 500 Erlangs).
 */
export function erlangB(agents: number, erlangs: number): number {
	if (erlangs <= 0) return 0;
	if (agents <= 0) return 1;
	let invB = 1.0;
	for (let k = 1; k <= agents; k++) {
		invB = 1.0 + (k / erlangs) * invB;
	}
	return 1.0 / invB;
}

/**
 * Computes exact Erlang-C delay probability P_w(N, A) using the stable Erlang-B identity:
 * P_w(N, A) = (N * B(N, A)) / (N - A * (1 - B(N, A)))
 */
export function erlangCProbabilityOfWait(agents: number, erlangs: number): number {
	if (erlangs <= 0) return 0;
	if (agents <= erlangs) return 1;
	const b = erlangB(agents, erlangs);
	const denom = agents - erlangs * (1 - b);
	if (denom <= 0) return 1;
	const pw = (agents * b) / denom;
	return Math.max(0, Math.min(1, pw));
}

/**
 * Computes exact Erlang-C staffing metrics for a single interval.
 */
export function calculateIntervalErlangC(
	input: ErlangCIntervalInput
): ErlangCIntervalResult {
	const volume = Math.max(0, input.volume);
	const intervalSeconds = Math.max(60, input.intervalSeconds);
	const concurrency = Math.max(1, Math.min(6, input.concurrency));
	const totalAht = Math.max(10, input.handleSeconds + input.acwSeconds);
	const effectiveAhtSeconds = totalAht / concurrency;

	const shrinkageFrac = Math.max(0, Math.min(0.65, input.shrinkagePct / 100));
	const targetSlaFrac = Math.max(0.1, Math.min(0.999, input.targetSlaPct / 100));
	const targetT = Math.max(1, input.targetAnswerSeconds);
	const maxOccFrac = Math.max(0.4, Math.min(0.99, input.maxOccupancyPct / 100));

	if (volume <= 0) {
		return {
			trafficIntensityErlangs: 0,
			effectiveAhtSeconds,
			rawAgentsNeeded: 0,
			scheduledAgentsExact: 0,
			scheduledAgentsCeil: 0,
			probabilityOfWaitPct: 0,
			achievedSlaPct: 100,
			averageSpeedOfAnswerSeconds: 0,
			occupancyPct: 0,
			bindingConstraint: "idle",
		};
	}

	const erlangs = (volume * effectiveAhtSeconds) / intervalSeconds;
	let n = Math.max(1, Math.floor(erlangs) + 1);

	let pw = 1;
	let sl = 0;
	let occ = 1;
	let slaMetFirstAtN: number | null = null;

	// Solve for smallest N >= floor(A)+1 satisfying BOTH Service Level and Max Occupancy
	for (let iter = 0; iter < 5000; iter++) {
		pw = erlangCProbabilityOfWait(n, erlangs);
		sl = 1 - pw * Math.exp((-(n - erlangs) * targetT) / effectiveAhtSeconds);
		occ = erlangs / n;

		if (slaMetFirstAtN === null && sl >= targetSlaFrac) {
			slaMetFirstAtN = n;
		}
		if (sl >= targetSlaFrac && occ <= maxOccFrac) {
			break;
		}
		n++;
	}

	const asaSeconds = n > erlangs ? pw * (effectiveAhtSeconds / (n - erlangs)) : 0;
	const scheduledExact = n / (1 - shrinkageFrac);
	const bindingConstraint: "sla" | "occupancy" =
		slaMetFirstAtN !== null && n > slaMetFirstAtN ? "occupancy" : "sla";

	return {
		trafficIntensityErlangs: erlangs,
		effectiveAhtSeconds,
		rawAgentsNeeded: n,
		scheduledAgentsExact: scheduledExact,
		scheduledAgentsCeil: Math.ceil(scheduledExact),
		probabilityOfWaitPct: pw * 100,
		achievedSlaPct: Math.max(0, Math.min(100, sl * 100)),
		averageSpeedOfAnswerSeconds: asaSeconds,
		occupancyPct: occ * 100,
		bindingConstraint,
	};
}

// ── 24-Hour Arrival Curve Simulation ──────────────────────────────────────────

export interface HourlyCapacityPoint {
	hour: number;
	hourLabel: string;
	volume: number;
	erlangs: number;
	rawAgents: number;
	scheduledAgentsExact: number;
	scheduledAgentsCeil: number;
	achievedSlaPct: number;
	asaSeconds: number;
	occupancyPct: number;
	isActive: boolean;
}

export interface FullDayCapacityInput {
	dailyVolume: number;
	operatingDaysPerWeek: number;
	operatingWindow: OperatingHoursPresetId;
	arrivalPattern: ArrivalPatternId;
	handleSeconds: number;
	acwSeconds: number;
	concurrency: number;
	targetSlaPct: number;
	targetAnswerSeconds: number;
	maxOccupancyPct: number;
	shrinkagePct: number;
	fteWeeklyHours: number;
}

export interface FullDayCapacityPlan {
	hourly: HourlyCapacityPoint[];
	activeHoursCount: number;
	peakHourLabel: string;
	peakHourVolume: number;
	peakRawAgents: number;
	peakScheduledAgents: number;
	peakErlangs: number;
	peakAsaSeconds: number;
	peakAchievedSlaPct: number;
	peakBindingConstraint: "sla" | "occupancy" | "idle";
	dailyRawAgentHours: number;
	dailyScheduledAgentHours: number;
	weeklyScheduledAgentHours: number;
	recommendedFtesExact: number;
	recommendedFtesCeil: number;
	weightedAvgSlaPct: number;
	weightedAvgAsaSeconds: number;
}

const BUSINESS_PEAK_SHAPE = [
	0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, // 00-07 inactive under 8h
	0.075, 0.115, 0.135, 0.13, 0.095, 0.115, 0.13, 0.115, 0.09, // 08-16 (9h active)
	0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
];

const EXTENDED_16H_SHAPE = [
	0.0, 0.0, 0.0, 0.0, 0.0, 0.0, // 00-05
	0.025, 0.04, 0.065, 0.085, 0.095, 0.09, 0.07, 0.08, 0.09, 0.085, 0.075, 0.065, 0.05, 0.04, 0.025, 0.02, // 06-21
	0.0, 0.0,
];

const GLOBAL_24H_SHAPE = [
	0.028, 0.032, 0.038, 0.042, 0.044, 0.04, 0.036, 0.042, // 00-07 APAC / Early EU
	0.052, 0.058, 0.062, 0.056, 0.048, 0.052, 0.058, 0.055, // 08-15 UK / EU & US East overlap
	0.052, 0.048, 0.044, 0.036, 0.028, 0.022, 0.015, 0.012, // 16-23 US West & Late
];

function getActiveHourBounds(windowId: OperatingHoursPresetId): [number, number] {
	if (windowId === "8h") return [8, 17]; // 9-hour span 08:00-17:00 (or 8h business day)
	if (windowId === "16h") return [6, 22]; // 16 hours 06:00-22:00
	return [0, 24]; // 24 hours
}

export function buildHourlyWeights(
	windowId: OperatingHoursPresetId,
	pattern: ArrivalPatternId
): number[] {
	const [startHour, endHour] = getActiveHourBounds(windowId);
	const raw = new Array<number>(24).fill(0);

	if (pattern === "flat") {
		for (let h = startHour; h < endHour; h++) raw[h] = 1;
	} else {
		const source =
			windowId === "8h"
				? BUSINESS_PEAK_SHAPE
				: windowId === "16h"
					? EXTENDED_16H_SHAPE
					: GLOBAL_24H_SHAPE;
		for (let h = startHour; h < endHour; h++) {
			// If user picks "global-wave" inside 8h/16h or "business-peak" inside 24h,
			// preserve active window strictly and weight nicely.
			const baseVal =
				pattern === "global-wave" && windowId === "24h"
					? GLOBAL_24H_SHAPE[h]!
					: pattern === "business-peak" && windowId === "24h"
						? Math.max(0.014, GLOBAL_24H_SHAPE[h]!)
						: source[h] || 0.02;
			raw[h] = baseVal;
		}
	}

	const sum = raw.reduce((a, b) => a + b, 0);
	return sum > 0 ? raw.map((w) => w / sum) : raw;
}

export function calculate24HourCapacityPlan(
	input: FullDayCapacityInput
): FullDayCapacityPlan {
	const weights = buildHourlyWeights(input.operatingWindow, input.arrivalPattern);
	const dailyVol = Math.max(0, input.dailyVolume);
	const daysPerWeek = Math.max(1, Math.min(7, Math.round(input.operatingDaysPerWeek)));
	const fteWeeklyHours = Math.max(20, Math.min(50, input.fteWeeklyHours));

	const hourly: HourlyCapacityPoint[] = weights.map((w, hour) => {
		const isActive = w > 0;
		const volume = isActive ? dailyVol * w : 0;
		const res = calculateIntervalErlangC({
			volume,
			intervalSeconds: 3600,
			handleSeconds: input.handleSeconds,
			acwSeconds: input.acwSeconds,
			concurrency: input.concurrency,
			targetSlaPct: input.targetSlaPct,
			targetAnswerSeconds: input.targetAnswerSeconds,
			maxOccupancyPct: input.maxOccupancyPct,
			shrinkagePct: input.shrinkagePct,
		});

		return {
			hour,
			hourLabel: `${String(hour).padStart(2, "0")}:00`,
			volume,
			erlangs: res.trafficIntensityErlangs,
			rawAgents: res.rawAgentsNeeded,
			scheduledAgentsExact: res.scheduledAgentsExact,
			scheduledAgentsCeil: res.scheduledAgentsCeil,
			achievedSlaPct: res.achievedSlaPct,
			asaSeconds: res.averageSpeedOfAnswerSeconds,
			occupancyPct: res.occupancyPct,
			isActive,
		};
	});

	const activePoints = hourly.filter((p) => p.isActive);
	let peakPoint = hourly[0]!;
	for (const pt of hourly) {
		if (pt.volume > peakPoint.volume) peakPoint = pt;
	}

	const peakErlangRes = calculateIntervalErlangC({
		volume: peakPoint.volume,
		intervalSeconds: 3600,
		handleSeconds: input.handleSeconds,
		acwSeconds: input.acwSeconds,
		concurrency: input.concurrency,
		targetSlaPct: input.targetSlaPct,
		targetAnswerSeconds: input.targetAnswerSeconds,
		maxOccupancyPct: input.maxOccupancyPct,
		shrinkagePct: input.shrinkagePct,
	});

	const dailyRawAgentHours = hourly.reduce((s, p) => s + p.rawAgents, 0);
	const dailyScheduledAgentHours = hourly.reduce(
		(s, p) => s + p.scheduledAgentsExact,
		0
	);
	const weeklyScheduledAgentHours = dailyScheduledAgentHours * daysPerWeek;
	const recommendedFtesExact = weeklyScheduledAgentHours / fteWeeklyHours;
	const recommendedFtesCeil =
		dailyVol > 0 ? Math.max(peakPoint.scheduledAgentsCeil, Math.ceil(recommendedFtesExact)) : 0;

	const totalVol = hourly.reduce((s, p) => s + p.volume, 0);
	const weightedAvgSlaPct =
		totalVol > 0
			? hourly.reduce((s, p) => s + p.achievedSlaPct * p.volume, 0) / totalVol
			: 100;
	const weightedAvgAsaSeconds =
		totalVol > 0
			? hourly.reduce((s, p) => s + p.asaSeconds * p.volume, 0) / totalVol
			: 0;

	return {
		hourly,
		activeHoursCount: activePoints.length,
		peakHourLabel: peakPoint.hourLabel,
		peakHourVolume: peakPoint.volume,
		peakRawAgents: peakPoint.rawAgents,
		peakScheduledAgents: peakPoint.scheduledAgentsCeil,
		peakErlangs: peakPoint.erlangs,
		peakAsaSeconds: peakPoint.asaSeconds,
		peakAchievedSlaPct: peakPoint.achievedSlaPct,
		peakBindingConstraint: peakErlangRes.bindingConstraint,
		dailyRawAgentHours,
		dailyScheduledAgentHours,
		weeklyScheduledAgentHours,
		recommendedFtesExact,
		recommendedFtesCeil,
		weightedAvgSlaPct,
		weightedAvgAsaSeconds,
	};
}
