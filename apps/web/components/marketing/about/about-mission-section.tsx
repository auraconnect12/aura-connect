"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { AboutStoryPayload } from "@workspace/db";

const OPERATING_PRINCIPLES = [
	{
		number: "01",
		title: "Dedicated teams, not shared queues",
		detail:
			"Every client is served by a named team trained exclusively on their workflows, brand voice, and escalation paths.",
	},
	{
		number: "02",
		title: "Calibrated QA on every channel",
		detail:
			"100% of scorecards are audited weekly, with coach-led calibration sessions that keep quality from drifting at scale.",
	},
	{
		number: "03",
		title: "Clear reporting you can verify",
		detail:
			"Weekly performance reports, transparent billing, and a single accountable delivery lead — no black boxes.",
	},
];

export function AboutMissionSection({ content }: { content?: AboutStoryPayload }) {
	const principles = content?.principles?.length ? content.principles : OPERATING_PRINCIPLES;

	return (
		<section className="w-full py-16 sm:py-24 lg:py-28 bg-background border-b border-border/40">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
					{/* ── Left: Operations Photo with Ledger Caption ── */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.6 }}
						className="lg:col-span-5"
					>
						<div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border/60 bg-muted">
							<Image
								src={
									content?.storyImage ||
									"https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80"
								}
								alt="Aura delivery team planning a client workflow on a whiteboard"
								fill
								sizes="(max-width: 1024px) 100vw, 520px"
								className="object-cover object-center"
							/>
						</div>
						<div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
							<span>Delivery planning session</span>
							<span>Weekly QA Calibration</span>
						</div>
					</motion.div>

					{/* ── Right: Story & Operating Principles ── */}
					<div className="lg:col-span-7 flex flex-col">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							{content?.storyEyebrow || "Our Story"}
						</span>
						<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading text-foreground tracking-[-0.005em] leading-[1.22] mb-5 max-w-2xl">
							{content?.storyHeadline ||
								"Built because enterprises deserved better than a call-center queue."}
						</h2>
						<p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10 max-w-2xl font-normal">
							{content?.storyParagraph ||
								"Aura began with a simple observation: outsourced support fails when agents are anonymous, quality is sampled instead of audited, and nobody owns the outcome. We rebuilt the model around dedicated specialists, rigorous QA governance, and one accountable delivery lead per client."}
						</p>

						<div className="border-t border-border/60 divide-y divide-border/60">
							{principles.map((item, index) => (
								<motion.div
									key={item.number}
									initial={{ opacity: 0, y: 12 }}
									whileInView={{ opacity: 1, y: 0 }}
									viewport={{ once: true }}
									transition={{ duration: 0.4, delay: index * 0.08 }}
									className="grid grid-cols-[3rem_1fr] gap-4 py-5"
								>
									<span className="font-mono text-xs font-bold text-forest-surface pt-1">
										{item.number}
									</span>
									<div>
										<h3 className="text-sm sm:text-base font-medium font-heading text-foreground tracking-normal">
											{item.title}
										</h3>
										<p className="text-sm text-muted-foreground leading-relaxed mt-1 max-w-xl">
											{item.detail}
										</p>
									</div>
								</motion.div>
							))}
						</div>

						<div className="mt-8">
							<Link
								href="/services"
								className="inline-flex items-center justify-center gap-2 rounded-xl border border-border/80 bg-background hover:bg-muted text-foreground px-6 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
							>
								<span>Explore Our Practices</span>
								<HugeiconsIcon icon={ArrowRight01Icon} className="size-4" strokeWidth={2} />
							</Link>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default AboutMissionSection;
