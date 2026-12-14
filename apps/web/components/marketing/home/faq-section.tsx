"use client";

import * as React from "react";
import Link from "next/link";
import type { HomeFaqsPayload } from "@workspace/db";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { cn } from "@workspace/ui/lib/utils";

const FALLBACK_FAQS: HomeFaqsPayload = {
	eyebrow: "Frequently Asked Questions",
	headline: "Clear answers before we build your team.",
	subtext:
		"Everything operations leaders ask about onboarding speed, SLA governance, security controls, and commercial flexibility.",
	ctaCardTitle: "Need a custom scope or seat estimate?",
	ctaCardDescription:
		"Speak directly with our solutions architects — typical response in under 15 minutes during business coverage.",
	ctaPrimaryLabel: "Speak with Solutions",
	ctaSecondaryLabel: "Review Security Controls",
	items: [],
};

export function FaqSection({ content }: { content?: HomeFaqsPayload }) {
	const data = content?.items?.length ? content : FALLBACK_FAQS;
	const items = data.items;

	const categories = React.useMemo(() => {
		const seen = new Set<string>();
		for (const item of items) {
			const c = item.category?.trim();
			if (c) seen.add(c);
		}
		return seen.size > 1 ? ["All", ...Array.from(seen)] : [];
	}, [items]);

	const [activeCategory, setActiveCategory] = React.useState<string>("All");

	const visibleItems = React.useMemo(() => {
		if (activeCategory === "All") return items;
		return items.filter(
			(item) => item.category?.trim().toLowerCase() === activeCategory.toLowerCase()
		);
	}, [items, activeCategory]);

	if (items.length === 0) return null;

	const defaultOpenId = visibleItems[0]?.id;

	return (
		<section
			id="faqs"
			aria-labelledby="home-faqs-heading"
			className="w-full py-20 sm:py-24 lg:py-28 bg-muted/25 border-t border-border/50"
		>
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
					{/* Left Sticky Narrative & Escalation Card */}
					<div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
						<div>
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface block mb-3">
								{data.eyebrow}
							</span>
							<h2
								id="home-faqs-heading"
								className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2] mb-4"
							>
								{data.headline}
							</h2>
							<p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg">
								{data.subtext}
							</p>
						</div>

						{/* Architectural Direct Consultation Box */}
						<div className="rounded-2xl border border-border/80 bg-background p-6 sm:p-7 space-y-4">
							<div className="space-y-1.5">
								<h3 className="text-base sm:text-lg font-bold font-heading tracking-[-0.005em] text-foreground">
									{data.ctaCardTitle}
								</h3>
								<p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
									{data.ctaCardDescription}
								</p>
							</div>
							<div className="flex flex-wrap items-center gap-3 pt-1">
								<Link
									href="/contact"
									className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs sm:text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
								>
									<span>{data.ctaPrimaryLabel}</span>
									<HugeiconsIcon
										icon={ArrowRight01Icon}
										strokeWidth={2}
										className="size-4"
									/>
								</Link>
								<Link
									href="/security"
									className="inline-flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm font-semibold text-foreground/80 hover:text-forest-surface underline underline-offset-4 transition-colors"
								>
									<span>{data.ctaSecondaryLabel}</span>
								</Link>
							</div>
						</div>
					</div>

					{/* Right Interactive Accordion List */}
					<div className="lg:col-span-7 space-y-6">
						{categories.length > 0 && (
							<div
								role="tablist"
								aria-label="FAQ Topics"
								className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border/70 pb-px"
							>
								{categories.map((category) => {
									const isActive = activeCategory === category;
									return (
										<button
											key={category}
											type="button"
											role="tab"
											aria-selected={isActive}
											onClick={() => setActiveCategory(category)}
											className={cn(
												"relative pb-3 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
												isActive
													? "text-foreground font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
													: "text-muted-foreground hover:text-foreground"
											)}
										>
											{category}
										</button>
									);
								})}
							</div>
						)}

						<Accordion
							key={activeCategory}
							defaultValue={defaultOpenId ? [defaultOpenId] : []}
							className="space-y-3"
						>
							{visibleItems.map((faq, idx) => {
								const indexNum = String(idx + 1).padStart(2, "0");
								return (
									<AccordionItem
										key={faq.id}
										value={faq.id}
										className="rounded-2xl border border-border/80 bg-background px-5 sm:px-6 transition-colors hover:border-border data-open:border-primary/45 data-open:shadow-xs not-last:border-b"
									>
										<AccordionTrigger className="py-5 text-left hover:no-underline gap-4 items-center cursor-pointer">
											<div className="flex items-start sm:items-center gap-3.5 sm:gap-4 pr-2">
												<span className="font-mono text-xs font-semibold text-muted-foreground shrink-0 pt-0.5 sm:pt-0">
													{indexNum}
												</span>
												<div className="space-y-1">
													{faq.category && (
														<span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-forest-surface">
															{faq.category}
														</span>
													)}
													<span className="block text-sm sm:text-base lg:text-[17px] font-semibold font-sans text-foreground leading-snug">
														{faq.question}
													</span>
												</div>
											</div>
										</AccordionTrigger>
										<AccordionContent className="pt-0 pb-5 pl-7 sm:pl-9 pr-4 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
											{faq.answer}
										</AccordionContent>
									</AccordionItem>
								);
							})}
						</Accordion>
					</div>
				</div>
			</div>
		</section>
	);
}

export default FaqSection;
