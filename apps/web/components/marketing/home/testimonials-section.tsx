"use client";

import * as React from "react";

// ── Testimonial Item Interface ─────────────────────────────────────
export interface Testimonial {
	id: string;
	rowGroup?: number;
	quote: string;
	author: string;
	role: string;
	company: string;
	avatar: string;
}

// ── 12 Enterprise Customer Testimonials ────────────────────────────
// Row 1: High-Growth Fintech, SaaS & Global Brand Operators
export const TESTIMONIALS_ROW_1: Testimonial[] = [
	{
		id: "t-1",
		quote:
			"Aura built our 14-person KYB and disputes team in two weeks flat. Our merchant approval times dropped from ten days to same-day without sacrificing accuracy.",
		author: "Hannah Whitfield",
		role: "Head of Risk Operations",
		company: "Northbridge Payments",
		avatar:
			"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-2",
		quote:
			"Their technical support engineers slotted straight into our ticketing and log workflows. Our developers got over 25 hours a week back almost immediately.",
		author: "Tom Gallagher",
		role: "VP of Engineering",
		company: "MetricGrid Software",
		avatar:
			"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-3",
		quote:
			"Q4 used to bury our internal inbox for weeks. Aura's core-plus-seasonal setup kept live chat under a minute through Black Friday while lifting our exchange retention.",
		author: "Claire Beaumont",
		role: "Customer Experience Director",
		company: "Harbour & Loom Retail",
		avatar:
			"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-4",
		quote:
			"In patient care, warmth and privacy matter equally. Aura's coordinators feel like part of our clinic team and cut our intake backlog in less than a month.",
		author: "Dr. Imran Qureshi",
		role: "Operations Medical Director",
		company: "Alderbrook Care Network",
		avatar:
			"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-5",
		quote:
			"Having UK-trained accountants prepare clean FRS 105 drafts, VAT schedules, and SA100 working papers transformed our January Self Assessment season.",
		author: "Oliver Grant",
		role: "Managing Partner",
		company: "Grant & Co Chartered Accountants",
		avatar:
			"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-6",
		quote:
			"Handling overnight shipment delays takes calm, detail-oriented coordinators. Aura cut our dispatch notification lag in half while lowering shift overhead significantly.",
		author: "Camila Morales",
		role: "Director of Operations",
		company: "Portline Freight Group",
		avatar:
			"https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80",
	},
];

// Row 2: Financial Services, Marketplaces, SaaS & Travel Operations
export const TESTIMONIALS_ROW_2: Testimonial[] = [
	{
		id: "t-7",
		quote:
			"Our InfoSec review was thorough, and Aura passed cleanly by operating strictly inside our VPN and VDI workspace with documented clean-desk controls.",
		author: "Alexander Reid",
		role: "Chief Operating Officer",
		company: "Clearway Financial",
		avatar:
			"https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-8",
		quote:
			"Our seller onboarding and catalog checks never stop growing. Aura's back-office analysts keep listing quality consistent every single week with transparent reporting.",
		author: "Nadia Al-Harbi",
		role: "Head of Marketplace Ops",
		company: "SouqCraft Commerce",
		avatar:
			"https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-9",
		quote:
			"Software buyers expect real technical clarity, not generic macros. Aura's support team checks API logs, reproduces edge cases cleanly, and keeps our CSAT above 94%.",
		author: "Liam O'Connor",
		role: "Head of Customer Support",
		company: "Stackline Analytics",
		avatar:
			"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-10",
		quote:
			"Aura's HR coordinators cut our new-hire onboarding prep from two weeks down to four business days—and our hiring managers finally get same-day interview scheduling.",
		author: "Rachel Brooks",
		role: "VP of People Operations",
		company: "Wellspring Health Group",
		avatar:
			"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-11",
		quote:
			"When winter weather disrupted weekend bookings, Aura's dedicated travel desk kept every guest updated calmly and cleared the rebooking queue before Monday morning.",
		author: "Henrik Lind",
		role: "Head of Guest Services",
		company: "NordicStay Travel",
		avatar:
			"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&h=200&q=80",
	},
	{
		id: "t-12",
		quote:
			"Their weekly QA calibration calls are what set them apart. We never feel like an outsourced ticket number—the team genuinely understands our customers and brand voice.",
		author: "Priya Nair",
		role: "Head of Retention & Care",
		company: "Kestrel Direct Brands",
		avatar:
			"https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=200&h=200&q=80",
	},
];

// ── Single Testimonial Card Component ──────────────────────────────
// Requirements:
// - Background: matches Logo Cloud tiles (`bg-muted`)
// - Zero border, zero box shadow
// - Rounded corners, clean typography, double quotation mark in Champagne Gold (`text-primary`)
function TestimonialAvatar({
	avatar,
	author,
}: {
	avatar?: string;
	author: string;
}) {
	const [failed, setFailed] = React.useState(false);
	const trimmed = (avatar || "").trim();

	React.useEffect(() => {
		setFailed(false);
	}, [trimmed]);

	if (trimmed && !failed) {
		return (
			/* eslint-disable-next-line @next/next/no-img-element */
			<img
				src={trimmed}
				alt={author}
				onError={() => setFailed(true)}
				className="size-10 sm:size-11 rounded-full object-cover shrink-0 ring-2 ring-white/80 dark:ring-white/10"
				loading="lazy"
			/>
		);
	}

	const initials =
		author
			.split(" ")
			.map((p) => p[0])
			.join("")
			.slice(0, 2)
			.toUpperCase() || "AU";

	return (
		<div className="size-10 sm:size-11 rounded-full bg-forest text-white flex items-center justify-center font-heading text-xs font-bold shrink-0 ring-2 ring-white/80 dark:ring-white/10">
			{initials}
		</div>
	);
}

function TestimonialCard({ item }: { item: Testimonial }) {
	return (
		<div className="w-[360px] sm:w-[410px] shrink-0 rounded-2xl sm:rounded-3xl bg-muted p-6 sm:p-7 flex flex-col justify-between text-left select-none transition-colors duration-300 hover:bg-muted/80">
			<div>
				{/* Stylized Double Quotation Mark */}
				<svg
					className="size-7 text-primary shrink-0 mb-4"
					viewBox="0 0 24 24"
					fill="currentColor"
					aria-hidden="true"
				>
					<path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179z" />
				</svg>

				{/* Testimonial Quote */}
				<p className="text-sm sm:text-[14.5px] leading-relaxed text-foreground/90 font-normal mb-6">
					&ldquo;{item.quote}&rdquo;
				</p>
			</div>

			{/* Author Row: Avatar or Clean Initials + Name + Role/Company */}
			<div className="flex items-center gap-3.5 pt-2">
				<TestimonialAvatar avatar={item.avatar} author={item.author} />
				<div className="min-w-0 flex-1">
					<h4 className="text-xs sm:text-[13px] font-medium text-foreground font-heading tracking-[-0.005em] leading-snug truncate">
						{item.author}
					</h4>
					<p className="text-xs text-muted-foreground truncate">
						{item.role} · <span className="text-foreground/80 font-medium">{item.company}</span>
					</p>
				</div>
			</div>
		</div>
	);
}

// ── Main Testimonials Section with Alternate Smooth Marquee ────────
export function TestimonialsSection({
	items,
	eyebrow,
	headline,
	subtext,
}: {
	items?: Testimonial[];
	eyebrow?: string;
	headline?: string;
	subtext?: string;
}) {
	const { row1Source, row2Source } = React.useMemo(() => {
		if (!items || items.length === 0) {
			return { row1Source: TESTIMONIALS_ROW_1, row2Source: TESTIMONIALS_ROW_2 };
		}
		const r1 = items.filter((item) => item.rowGroup !== 2);
		const r2 = items.filter((item) => item.rowGroup === 2);
		return {
			row1Source: r1.length > 0 ? r1 : items,
			row2Source: r2.length > 0 ? r2 : r1.length > 0 ? r1 : items,
		};
	}, [items]);

	// 4x repeating array guarantees seamless 100% gapless loop even on 30-inch 4K/5K displays (5,000px+ half-track)
	const row1Repeated = React.useMemo(
		() => [...row1Source, ...row1Source, ...row1Source, ...row1Source],
		[row1Source]
	);
	const row2Repeated = React.useMemo(
		() => [...row2Source, ...row2Source, ...row2Source, ...row2Source],
		[row2Source]
	);

	return (
		<section
			id="testimonials"
			className="w-full py-24 sm:py-28 bg-background relative overflow-hidden scroll-mt-20 border-t border-border/40"
		>
			{/* ── Seamless Marquee Keyframes & Hover Pause CSS ── */}
			<style>{`
				@keyframes marquee-left {
					0% { transform: translateX(0%); }
					100% { transform: translateX(-50%); }
				}
				@keyframes marquee-right {
					0% { transform: translateX(-50%); }
					100% { transform: translateX(0%); }
				}
				.animate-track-left {
					display: flex;
					width: max-content;
					animation: marquee-left 68s linear infinite;
					will-change: transform;
				}
				.animate-track-right {
					display: flex;
					width: max-content;
					animation: marquee-right 68s linear infinite;
					will-change: transform;
				}
				.animate-track-left:hover,
				.animate-track-right:hover {
					animation-play-state: paused;
				}
			`}</style>

			{/* ── Section Header (Dribbble clean luxury typography) ── */}
			<div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center mb-14 sm:mb-18">
				<span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface dark:text-primary font-mono mb-3 block">
					{eyebrow || "Client Proof & Reviews"}
				</span>
				<h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-[-0.005em] text-foreground font-heading max-w-3xl mx-auto leading-[1.24] mb-4">
					{headline || "Words of praise from others about our presence."}
				</h2>
				<p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
					{subtext ||
						"Discover how high-growth tech platforms and global brands scale operations, eliminate SLA breaches, and elevate customer satisfaction with Aura."}
				</p>
			</div>

			{/* ── Full-Width Edge-to-Edge Marquee Container ── */}
			<div className="relative w-full overflow-hidden">
				{/* Left Edge Soft Gradient Fade Mask */}
				<div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 lg:w-48 bg-gradient-to-r from-background to-transparent z-20" />

				{/* Right Edge Soft Gradient Fade Mask */}
				<div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 lg:w-48 bg-gradient-to-l from-background to-transparent z-20" />

				<div className="flex flex-col gap-5 sm:gap-6">
					{/* ── Row 1: Sliding Left (Smooth Infinite Head-to-Tail Loop) ── */}
					<div className="overflow-hidden w-full">
						<div className="animate-track-left gap-5 sm:gap-6">
							{/* Track Part 1 */}
							<div className="flex gap-5 sm:gap-6 shrink-0">
								{row1Repeated.map((item, idx) => (
									<TestimonialCard key={`r1-p1-${item.id}-${idx}`} item={item} />
								))}
							</div>
							{/* Track Part 2 (Identical clone for seamless 0% to -50% loop) */}
							<div className="flex gap-5 sm:gap-6 shrink-0" aria-hidden="true">
								{row1Repeated.map((item, idx) => (
									<TestimonialCard key={`r1-p2-${item.id}-${idx}`} item={item} />
								))}
							</div>
						</div>
					</div>

					{/* ── Row 2: Sliding Right (Alternate Direction Smooth Infinite Loop) ── */}
					<div className="overflow-hidden w-full">
						<div className="animate-track-right gap-5 sm:gap-6">
							{/* Track Part 1 */}
							<div className="flex gap-5 sm:gap-6 shrink-0">
								{row2Repeated.map((item, idx) => (
									<TestimonialCard key={`r2-p1-${item.id}-${idx}`} item={item} />
								))}
							</div>
							{/* Track Part 2 (Identical clone for seamless -50% to 0% loop) */}
							<div className="flex gap-5 sm:gap-6 shrink-0" aria-hidden="true">
								{row2Repeated.map((item, idx) => (
									<TestimonialCard key={`r2-p2-${item.id}-${idx}`} item={item} />
								))}
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default TestimonialsSection;
