"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

// Follow-the-sun coverage windows expressed in UTC so the three regional
// shifts can be drawn on one continuous 24-hour bar.
const COVERAGE_WINDOWS = [
	{
		region: "APAC & Gulf",
		hubs: "Daytime Operations Cohort",
		utc: "00:00 – 08:00 UTC",
		start: 0,
		span: 8,
	},
	{
		region: "UK & EMEA",
		hubs: "GMT / BST / CET Window",
		utc: "08:00 – 16:00 UTC",
		start: 8,
		span: 8,
	},
	{
		region: "Americas",
		hubs: "EST / CST / PST Window",
		utc: "16:00 – 24:00 UTC",
		start: 16,
		span: 8,
	},
];

const ACADEMY_STAGES = [
	{
		stage: "Stage 1",
		title: "SOP Immersion",
		detail:
			"Brand voice, product knowledge, escalation paths, and tooling taught by dedicated trainers.",
		duration: "Weeks 1–2",
	},
	{
		stage: "Stage 2",
		title: "Practice & Shadow Sign-Off",
		detail:
			"Simulated customer interactions and supervisor shadowing. Specialists pass a 95% quality review before going live.",
		duration: "Week 2",
	},
	{
		stage: "Stage 3",
		title: "Live Calibration",
		detail:
			"Weekly scorecard audits and coach-led calibration keep quality consistent as your team scales.",
		duration: "Ongoing",
	},
];

export function AboutDeliverySection() {
	return (
		<section className="w-full py-16 sm:py-24 lg:py-28 bg-muted/20 border-b border-border/40">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
					{/* ── Left: Follow-the-Sun Coverage ── */}
					<div className="lg:col-span-7">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Global Delivery
						</span>
						<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading text-foreground tracking-[-0.005em] leading-[1.22] mb-4 max-w-xl">
							Continuous coverage across three regional shifts.
						</h2>
						<p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10 max-w-xl font-normal">
							Work hands off smoothly between dedicated regional shift teams with documented
							briefings, so a ticket opened at midnight is handled by someone alert and active.
						</p>

						{/* 24-hour coverage bar */}
						<div className="rounded-xl border border-border/70 bg-card p-5 sm:p-6">
							<div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-muted-foreground mb-3">
								<span>00:00</span>
								<span>08:00</span>
								<span>16:00</span>
								<span>24:00 UTC</span>
							</div>

							<div className="grid grid-cols-3 gap-1">
								{COVERAGE_WINDOWS.map((window, index) => (
									<div
										key={window.region}
										className={
											index === 1
												? "h-14 rounded-md bg-forest-surface"
												: index === 0
													? "h-14 rounded-md bg-forest"
													: "h-14 rounded-md bg-forest/80"
										}
									/>
								))}
							</div>

							<div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-border/60 pt-5">
								{COVERAGE_WINDOWS.map((window) => (
									<div key={window.region}>
										<span className="font-heading text-base font-medium tracking-normal text-foreground block">
											{window.region}
										</span>
										<span className="text-sm text-muted-foreground block">{window.hubs}</span>
										<span className="font-mono text-[11px] text-forest-surface mt-1 block">
											{window.utc}
										</span>
									</div>
								))}
							</div>
						</div>

						<div className="mt-6">
							<Link
								href="/status"
								className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-forest-surface transition-colors"
							>
								<span>Inspect continuity &amp; service status</span>
								<HugeiconsIcon icon={ArrowRight01Icon} className="size-4" strokeWidth={2} />
							</Link>
						</div>
					</div>

					{/* ── Right: Aura Academy Pathway ── */}
					<div className="lg:col-span-5">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Aura Academy
						</span>
						<h3 className="text-xl sm:text-2xl font-medium font-heading text-foreground tracking-normal leading-[1.25] mb-8">
							How every specialist earns a live queue.
						</h3>

						<div className="space-y-0">
							{ACADEMY_STAGES.map((item, index) => {
								const isLast = index === ACADEMY_STAGES.length - 1;
								return (
									<div key={item.stage} className="grid grid-cols-[24px_1fr] gap-x-5">
										<div className="flex flex-col items-center">
											<div className="size-3 rounded-full bg-forest-surface shrink-0 mt-1.5" />
											{!isLast && <div className="w-px flex-1 bg-border my-2" />}
										</div>
										<div className={isLast ? "pb-0" : "pb-8"}>
											<div className="flex items-center justify-between gap-3">
												<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
													{item.stage}
												</span>
												<span className="font-mono text-[11px] text-forest-surface">
													{item.duration}
												</span>
											</div>
											<h4 className="text-sm sm:text-base font-medium font-heading text-foreground tracking-normal mt-1">
												{item.title}
											</h4>
											<p className="text-sm text-muted-foreground leading-relaxed mt-1.5">
												{item.detail}
											</p>
										</div>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default AboutDeliverySection;
