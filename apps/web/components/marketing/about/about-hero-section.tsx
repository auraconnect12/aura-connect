"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	ArrowRight01Icon,
	ArrowUpRight01Icon,
	AnalyticsUpIcon,
	ShieldCheckIcon,
	Clock01Icon,
	CheckmarkBadge01Icon,
} from "@hugeicons/core-free-icons";

export interface AboutHeroSectionProps {
	badge?: string;
	title?: string;
	description?: string;
	primaryCtaText?: string;
	primaryCtaHref?: string;
	secondaryCtaText?: string;
	secondaryCtaHref?: string;
	imageSrc?: string;
}

type MetricView = "service" | "quality";

const METRIC_VIEWS: Record<
	MetricView,
	{
		label: string;
		value: string;
		trend: string;
		toggle: string;
		rows: { icon: typeof Clock01Icon; name: string; value: string }[];
	}
> = {
	service: {
		label: "Audited SLA Adherence",
		value: "99.4%",
		trend: "+0.8 pts QoQ",
		toggle: "View Quality",
		rows: [
			{ icon: Clock01Icon, name: "Tier-2 First Response", value: "45s" },
			{ icon: ShieldCheckIcon, name: "Escalation Rate", value: "0.6%" },
		],
	},
	quality: {
		label: "Customer Satisfaction",
		value: "98.4%",
		trend: "+1.2 pts QoQ",
		toggle: "View Service Levels",
		rows: [
			{ icon: CheckmarkBadge01Icon, name: "First-Contact Resolution", value: "89%" },
			{ icon: AnalyticsUpIcon, name: "Scorecards Audited", value: "100%" },
		],
	},
};

export function AboutHeroSection({
	badge = "About Aura",
	title = "Human expertise, governed for enterprise scale.",
	description = "Aura builds dedicated customer operations teams for enterprises that refuse to trade quality for volume. Certified specialists, calibrated QA, and transparent SLA governance across four global delivery hubs.",
	primaryCtaText = "Book an Executive Briefing",
	primaryCtaHref = "/contact",
	secondaryCtaText = "Explore Services",
	secondaryCtaHref = "/services",
	imageSrc = "https://images.unsplash.com/photo-1573164574572-cb89e39749b4?auto=format&fit=crop&w=1000&q=80",
}: AboutHeroSectionProps) {
	const [activeView, setActiveView] = React.useState<MetricView>("service");
	const view = METRIC_VIEWS[activeView];

	return (
		<section className="relative w-full overflow-hidden bg-background pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 lg:pb-28">
			<div className="relative mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
					{/* ── Left Column: Editorial Typography & CTAs ── */}
					<motion.div
						initial={{ opacity: 0, y: 24 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
						className="flex flex-col items-start lg:col-span-7 xl:col-span-7"
					>
						<div className="inline-flex items-center rounded-full bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background mb-6 sm:mb-8">
							<span>{badge}</span>
						</div>

						<h1 className="text-3xl sm:text-4xl lg:text-[2.8rem] xl:text-[3.05rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-6">
							{title}
						</h1>

						<p className="text-base sm:text-lg lg:text-[1.125rem] text-muted-foreground leading-relaxed max-w-2xl mb-8 sm:mb-10 font-normal">
							{description}
						</p>

						<div className="flex flex-wrap items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
							<Link
								href={primaryCtaHref}
								className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary-hover hover:-translate-y-0.5 active:translate-y-0"
							>
								<span>{primaryCtaText}</span>
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Link>

							<Link
								href={secondaryCtaHref}
								className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-border/90 bg-background hover:bg-muted/80 text-foreground px-7 py-3.5 text-sm sm:text-base font-medium transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
							>
								<span>{secondaryCtaText}</span>
							</Link>
						</div>

						<div className="mt-10 sm:mt-12 flex flex-wrap items-center gap-6 text-xs text-muted-foreground font-mono">
							<div className="flex items-center gap-2">
								<HugeiconsIcon icon={ShieldCheckIcon} className="size-4 text-forest-surface" strokeWidth={2} />
								<span>SOC-2 &amp; ISO 27001 Certified</span>
							</div>
							<div className="flex items-center gap-2">
								<HugeiconsIcon icon={AnalyticsUpIcon} className="size-4 text-forest-surface" strokeWidth={2} />
								<span>99.4% Audited SLA Adherence</span>
							</div>
						</div>
					</motion.div>

					{/* ── Right Column: Operations Photo + Floating Performance Card ── */}
					<motion.div
						initial={{ opacity: 0, scale: 0.96 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
						className="relative flex justify-center lg:justify-end lg:col-span-5 xl:col-span-5 pt-4 pb-10 sm:pb-12 lg:pb-0"
					>
						<div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-none">
							<div className="relative aspect-[4/4.9] w-full overflow-hidden rounded-[2.25rem] sm:rounded-[2.75rem] border border-border/60 bg-muted/30 shadow-2xl">
								<Image
									src={imageSrc}
									alt="Aura operations leadership team in a delivery planning session"
									fill
									sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 480px"
									className="object-cover object-center transition-transform duration-700 hover:scale-105"
									priority
								/>
								<div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
							</div>

							{/* Floating Performance Card */}
							<motion.div
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
								className="absolute -bottom-6 -left-3 sm:-bottom-8 sm:-left-8 z-20 w-[270px] sm:w-[290px] rounded-2xl bg-card/95 backdrop-blur-md border border-border/80 p-4 sm:p-5 shadow-2xl transition-transform duration-300 hover:-translate-y-1"
							>
								<div className="flex items-start justify-between">
									<div>
										<p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
											{view.label}
										</p>
										<div className="mt-1 flex items-baseline gap-2">
											<span className="text-xl sm:text-2xl font-bold font-heading text-foreground tracking-[-0.005em]">
												{view.value}
											</span>
										</div>
									</div>

									<div className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-primary/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F7E89]">
										<HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3" strokeWidth={2.5} />
										<span>{view.trend}</span>
									</div>
								</div>

								<div className="my-3.5 h-px w-full bg-border/60" />

								<div>
									<div className="flex items-center justify-between mb-2">
										<span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
											Last 90 days
										</span>
										<button
											type="button"
											onClick={() =>
												setActiveView((prev) => (prev === "service" ? "quality" : "service"))
											}
											className="text-[10px] text-forest-surface hover:underline font-mono cursor-pointer"
										>
											{view.toggle}
										</button>
									</div>

									<div className="space-y-2">
										{view.rows.map((row) => (
											<div key={row.name} className="flex items-center justify-between text-xs">
												<div className="flex items-center gap-2">
													<div className="size-6 rounded-md bg-muted flex items-center justify-center text-foreground">
														<HugeiconsIcon icon={row.icon} className="size-3.5" />
													</div>
													<span className="font-medium text-foreground">{row.name}</span>
												</div>
												<span className="font-mono text-xs font-semibold text-[#0F7E89]">
													{row.value}
												</span>
											</div>
										))}
									</div>
								</div>
							</motion.div>
						</div>
					</motion.div>
				</div>
			</div>
		</section>
	);
}

export default AboutHeroSection;
