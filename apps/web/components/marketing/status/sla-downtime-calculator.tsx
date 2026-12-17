"use client";

import * as React from "react";
import { Label } from "@workspace/ui/components/label";
import { NumericAddonInput } from "@/components/marketing/estimator/numeric-addon-input";
import { cn } from "@workspace/ui/lib/utils";

type SlaWindowId = "monthly" | "quarterly" | "annual";

const SLA_PRESETS = [99.5, 99.9, 99.95, 99.98, 99.99] as const;

const SLA_WINDOWS: Record<
	SlaWindowId,
	{ label: string; days: number; note: string }
> = {
	monthly: { label: "Monthly (30 Days)", days: 30, note: "2,592,000 sec" },
	quarterly: { label: "Quarterly (90 Days)", days: 90, note: "7,776,000 sec" },
	annual: { label: "Annual (365 Days)", days: 365, note: "31,536,000 sec" },
};

function formatDuration(totalSeconds: number): string {
	if (totalSeconds <= 0) return "0s";
	const days = Math.floor(totalSeconds / 86400);
	const hours = Math.floor((totalSeconds % 86400) / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = Math.round(totalSeconds % 60);

	const parts: string[] = [];
	if (days > 0) parts.push(`${days}d`);
	if (hours > 0) parts.push(`${hours}h`);
	if (minutes > 0) parts.push(`${minutes}m`);
	if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
	return parts.join(" ");
}

export function SlaDowntimeCalculator() {
	const [slaPct, setSlaPct] = React.useState<number>(99.98);
	const [windowId, setWindowId] = React.useState<SlaWindowId>("monthly");

	const win = SLA_WINDOWS[windowId];
	const totalSeconds = win.days * 86400;
	const safeSla = Math.max(90, Math.min(99.999, slaPct));
	const downtimeFraction = (100 - safeSla) / 100;
	const permissibleDowntimeSeconds = totalSeconds * downtimeFraction;
	const dailyEquivalentSeconds = 86400 * downtimeFraction;

	return (
		<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
			{/* Left: SLA Controls */}
			<div className="lg:col-span-7 rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-6">
				<div>
					<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-1.5">
						Exact SLA Budget Formula
					</span>
					<h3 className="text-lg sm:text-xl font-medium font-heading text-foreground">
						Convert contractual SLA % into exact operational downtime allowance.
					</h3>
				</div>

				<div className="space-y-2.5">
					<Label>Select Target SLA Tier or Enter Custom %</Label>
					<div className="flex flex-wrap gap-2">
						{SLA_PRESETS.map((preset) => (
							<button
								key={preset}
								type="button"
								onClick={() => setSlaPct(preset)}
								className={cn(
									"rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer",
									Math.abs(slaPct - preset) < 0.0001
										? "border-forest bg-forest text-white"
										: "border-border/75 bg-background text-muted-foreground hover:text-foreground"
								)}
							>
								{preset}%
							</button>
						))}
					</div>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div className="space-y-1.5">
						<Label htmlFor="sla-custom-pct">Custom SLA Target (%)</Label>
						<NumericAddonInput
							id="sla-custom-pct"
							ariaLabel="Custom SLA percentage target"
							value={slaPct}
							min={90}
							max={99.999}
							suffix="%"
							onValueChange={(next) => setSlaPct(Math.min(99.999, Math.max(90, next)))}
						/>
					</div>

					<div className="space-y-1.5">
						<Label>Measurement Window</Label>
						<div className="grid grid-cols-3 gap-1.5">
							{(Object.keys(SLA_WINDOWS) as SlaWindowId[]).map((key) => (
								<button
									key={key}
									type="button"
									onClick={() => setWindowId(key)}
									className={cn(
										"rounded-lg border px-2 py-2.5 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
										windowId === key
											? "border-forest bg-forest text-white"
											: "border-border/75 bg-background text-muted-foreground hover:text-foreground"
									)}
								>
									{key === "monthly" ? "30d" : key === "quarterly" ? "90d" : "365d"}
								</button>
							))}
						</div>
					</div>
				</div>

				<p className="text-[11px] font-mono text-muted-foreground leading-relaxed border-t border-border/60 pt-4">
					Formula: (1 − {safeSla}% / 100) × {totalSeconds.toLocaleString()} sec ({win.label}) ={" "}
					{permissibleDowntimeSeconds.toFixed(1)} seconds maximum unscheduled interruption.
				</p>
			</div>

			{/* Right: Forest Math Output */}
			<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 flex flex-col justify-between border border-forest-surface">
				<div>
					<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-2">
						Permissible Unscheduled Window
					</span>
					<div className="text-3xl sm:text-4xl font-bold font-heading tracking-[-0.005em] text-white mb-1">
						{formatDuration(permissibleDowntimeSeconds)}
					</div>
					<span className="font-mono text-xs text-forest-muted block mb-6">
						{safeSla}% target over {win.label}
					</span>

					<div className="border-y border-white/12 divide-y divide-white/12 text-xs sm:text-sm">
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Total Window Seconds</span>
							<span className="font-mono font-semibold text-white">
								{win.note}
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Max Interruption (Seconds)</span>
							<span className="font-mono font-semibold text-primary">
								{permissibleDowntimeSeconds.toFixed(1)} sec
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Daily Equivalent Budget</span>
							<span className="font-mono font-semibold text-white">
								{formatDuration(dailyEquivalentSeconds)} / day
							</span>
						</div>
						<div className="py-3 flex justify-between gap-4">
							<span className="text-forest-muted">Aura Shift Reroute Target</span>
							<span className="font-mono font-semibold text-primary">
								&lt; 15m Failover SOP
							</span>
						</div>
					</div>
				</div>

				<p className="text-[11px] text-forest-muted/80 leading-relaxed pt-5">
					Every dedicated account specifies contractual SLA tiers, automated P1 paging rules,
					and monthly service credit thresholds inside the Master Services Agreement.
				</p>
			</div>
		</div>
	);
}
