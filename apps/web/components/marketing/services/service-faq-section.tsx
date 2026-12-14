"use client";

import Link from "next/link";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

const SERVICE_FAQS = [
	{
		value: "faq-1",
		question: "How quickly can a dedicated BPO team go live?",
		answer:
			"Most dedicated teams launch within 14 business days from scope approval. Days 1–3 cover workflow and ticket audits, days 4–8 handle candidate selection and secure access setup, days 9–12 focus on brand training and supervised practice queues, and day 14 marks full live coverage.",
	},
	{
		value: "faq-2",
		question: "Will your specialists work inside our existing CRM and helpdesk?",
		answer:
			"Yes. Our teams work directly inside your existing helpdesk, CRM, and telephony tools using role-based permissions and your documented SOPs—so you never need to migrate platforms or change how your internal staff operates.",
	},
	{
		value: "faq-3",
		question: "What are the minimum team sizes and contract flexibility?",
		answer:
			"Dedicated teams typically start at 3 full-time specialists (FTE) on predictable monthly retainers. If you need after-hours or seasonal surge support, you can add flexible capacity in increments of 5 to 50+ agents ahead of peak launches or holiday traffic.",
	},
	{
		value: "faq-4",
		question: "How do you monitor quality assurance (QA) and SLA compliance?",
		answer:
			"Every team includes a dedicated Team Lead and QA Coach who review sample tickets, chats, and calls every week against your brand scorecard. We hold weekly calibration calls with your managers to keep CSAT above 98% and prevent quality drift.",
	},
	{
		value: "faq-5",
		question: "Can we combine multiple services like Customer Support and Back-Office?",
		answer:
			"Yes. Many clients run blended operations under one roof—for instance pairing 24/7 omnichannel customer care with back-office verification, billing support, or technical troubleshooting managed under a single delivery lead.",
	},
	{
		value: "faq-6",
		question: "What security certifications protect our customer data?",
		answer:
			"Our delivery centers operate under SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 frameworks. Every floor enforces paperless clean-desk rules, disabled USB/local downloads, SSO/MFA login controls, and background-vetted staff.",
	},
];

export function ServiceFaqSection() {
	return (
		<section className="w-full py-20 sm:py-28 bg-muted/20 border-t border-border/40">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
					{/* Left Column: Title & Consultation Link */}
					<div className="lg:col-span-4">
						<span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface dark:text-primary font-mono mb-3 block">
							Procurement &amp; Operations FAQ
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2] mb-4">
							Common questions from ops leaders.
						</h2>
						<p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
							Need custom seat pricing, compliance documentation, or a tailored workflow audit? Speak directly with our solutions leads.
						</p>
						<Link
							href="/contact"
							className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary underline underline-offset-4 transition-colors"
						>
							<span>Schedule a technical scoping call</span>
							<HugeiconsIcon
								icon={ArrowRight01Icon}
								strokeWidth={2}
								className="size-4"
							/>
						</Link>
					</div>

					{/* Right Column: Clean Editorial Accordion */}
					<div className="lg:col-span-8">
						<Accordion className="border-t border-border/70">
							{SERVICE_FAQS.map((faq) => (
								<AccordionItem
									key={faq.value}
									value={faq.value}
									className="border-b border-border/70 py-2"
								>
									<AccordionTrigger className="py-4 text-left text-base sm:text-lg font-semibold font-sans text-foreground hover:no-underline hover:text-forest-surface dark:hover:text-primary transition-colors cursor-pointer">
										{faq.question}
									</AccordionTrigger>
									<AccordionContent className="text-sm sm:text-base text-muted-foreground leading-relaxed pb-5 pr-6">
										{faq.answer}
									</AccordionContent>
								</AccordionItem>
							))}
						</Accordion>
					</div>
				</div>
			</div>
		</section>
	);
}

export default ServiceFaqSection;
