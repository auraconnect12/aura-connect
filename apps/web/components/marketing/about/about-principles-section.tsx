"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { AboutStoryPayload } from "@workspace/db";

const PRINCIPLES = [
	{
		title: "Integrity in Every Action",
		description:
			"We report results as they are, good or bad, so every decision builds lasting trust with our clients, partners, and frontline teams.",
	},
	{
		title: "Operational Rigor That Scales",
		description:
			"We pair experienced people with disciplined process, workflow tooling, and live analytics so quality holds steady as volumes and complexity grow.",
	},
	{
		title: "Security You Can Trust",
		description:
			"Protecting client and customer data is non-negotiable, backed by strict NDA governance, clean-desk office rules, and role-based access controls.",
	},
];

export function AboutPrinciplesSection({ content }: { content?: AboutStoryPayload }) {
	const items = content?.valuesList?.length ? content.valuesList : PRINCIPLES;

	return (
		<section id="pillars" className="w-full py-16 sm:py-24 lg:py-28 bg-background border-b border-border/40 scroll-mt-20">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				
				{/* Section Header */}
				<div className="max-w-3xl mb-12 sm:mb-16">
					<h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold font-heading text-foreground tracking-[-0.005em] leading-[1.22] mb-4">
						{content?.valuesHeadline || "Guided by principles, proven in operations"}
					</h2>
					<p className="text-base sm:text-lg text-muted-foreground leading-relaxed font-normal">
						{content?.valuesSubtext ||
							"Three commitments shape how we staff, train, and govern every client engagement."}
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
					
					{/* ── Left Column: Team Collaboration Workshop Photo ── */}
					<motion.div
						initial={{ opacity: 0, scale: 0.97 }}
						whileInView={{ opacity: 1, scale: 1 }}
						viewport={{ once: true }}
						transition={{ duration: 0.6 }}
						className="lg:col-span-6"
					>
						<div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl sm:rounded-[2rem] border border-border/60 bg-muted shadow-xl">
							<Image
								src={
									content?.valuesImage ||
									"https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
								}
								alt="Aura support specialists working in a dedicated team"
								fill
								sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
								className="object-cover"
							/>
						</div>
					</motion.div>

					{/* ── Right Column: Stacked Principles List ── */}
					<div className="lg:col-span-6 flex flex-col divide-y divide-border/60">
						{items.map((principle, index) => (
							<motion.div
								key={principle.title}
								initial={{ opacity: 0, y: 16 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.4, delay: index * 0.12 }}
								className="py-6 sm:py-7 first:pt-0 last:pb-0"
							>
								<h3 className="text-base sm:text-lg font-medium font-heading text-foreground tracking-normal mb-2">
									{principle.title}
								</h3>
								<p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-normal">
									{principle.description}
								</p>
							</motion.div>
						))}
					</div>

				</div>

			</div>
		</section>
	);
}

export default AboutPrinciplesSection;
