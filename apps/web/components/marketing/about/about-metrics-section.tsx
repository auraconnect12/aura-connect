"use client";

import * as React from "react";
import { motion } from "framer-motion";
import type { AboutStoryPayload } from "@workspace/db";

const METRICS = [
	{ value: "10M+", label: "Customer inquiries resolved annually" },
	{ value: "99.4%", label: "Audited SLA adherence across all teams" },
	{ value: "24/7", label: "Continuous shift coverage across Americas, EMEA & APAC timezones" },
	{ value: "14 Days", label: "Average time from kickoff to live production" },
];

export function AboutMetricsSection({ content }: { content?: AboutStoryPayload }) {
	const items = content?.ledgerMetrics?.length ? content.ledgerMetrics : METRICS;

	return (
		<section className="w-full py-16 sm:py-24 bg-background border-b border-border/40">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				{/* Section Header */}
				<div className="max-w-2xl mb-12 sm:mb-16">
					<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
						{content?.metricsEyebrow || "Operational Ledger"}
					</span>
					<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading text-foreground tracking-[-0.005em] leading-[1.22] mb-4">
						{content?.metricsHeadline || "Operations measured, audited, and reported."}
					</h2>
					<p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-normal">
						{content?.metricsSubtext ||
							"The figures below are tracked through contractual SLAs and weekly governance reviews, not marketing estimates."}
					</p>
				</div>

				{/* 4 Metric Hairline Grid */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-border/60 divide-y sm:divide-y-0 sm:divide-x divide-border/60">
					{items.map((metric, index) => (
						<motion.div
							key={metric.label}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: index * 0.08 }}
							className="flex flex-col py-8 sm:py-10 px-0 sm:px-6 first:sm:pl-0"
						>
							<span className="text-3xl sm:text-4xl lg:text-[2.55rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-none mb-3">
								{metric.value}
							</span>
							<span className="text-sm font-medium text-muted-foreground leading-snug max-w-[16rem]">
								{metric.label}
							</span>
						</motion.div>
					))}
				</div>
			</div>
		</section>
	);
}

export default AboutMetricsSection;
