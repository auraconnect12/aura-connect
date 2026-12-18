import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ShieldCheckIcon } from "@hugeicons/core-free-icons";
import type { LegalDocumentPayload } from "@workspace/db";

interface LegalDocumentViewProps {
	doc: LegalDocumentPayload;
	activeSlug: "privacy" | "terms" | "cookies";
	contactEmail?: string;
	visibleLegal?: {
		privacy: boolean;
		terms: boolean;
		cookies: boolean;
		security: boolean;
	};
}

export function LegalDocumentView({
	doc,
	activeSlug,
	contactEmail = "contact@auraconnectbpo.com",
	visibleLegal = {
		privacy: true,
		terms: true,
		cookies: true,
		security: true,
	},
}: LegalDocumentViewProps) {
	const relatedDocs = [
		{ slug: "privacy", label: "Privacy Policy", href: "/privacy", show: visibleLegal.privacy },
		{ slug: "terms", label: "Terms & Conditions", href: "/terms", show: visibleLegal.terms },
		{ slug: "cookies", label: "Cookie Policy", href: "/cookies", show: visibleLegal.cookies },
		{ slug: "security", label: "Security & Trust Center", href: "/security", show: visibleLegal.security },
	].filter((item) => item.show);

	return (
		<div className="flex flex-col w-full bg-background">
			{/* ── 1. Editorial Legal Hero ── */}
			<section className="w-full border-b border-border/60 pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16">
				<div className="mx-auto max-w-7xl xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
					<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
						{doc.eyebrow}
					</span>
					<h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.15] mb-5 max-w-3xl">
						{doc.title}
					</h1>
					<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl mb-7">
						{doc.summary}
					</p>

					<div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-muted-foreground pt-5 border-t border-border/60">
						<span>
							Effective Date:{" "}
							<strong className="text-foreground font-semibold">{doc.effectiveDate}</strong>
						</span>
						<span className="hidden sm:inline text-border">|</span>
						<span>
							Last Updated:{" "}
							<strong className="text-foreground font-semibold">{doc.lastUpdated}</strong>
						</span>
						<span className="hidden sm:inline text-border">|</span>
						<span>
							Applies Globally:{" "}
							<strong className="text-foreground font-semibold">Aura Connect BPO</strong>
						</span>
					</div>
				</div>
			</section>

			{/* ── 2. Structured Two-Column Editorial Reading Layout ── */}
			<section className="w-full py-14 sm:py-20">
				<div className="mx-auto max-w-7xl xl:max-w-[1400px] px-4 sm:px-6 lg:px-8">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
						{/* Left Sticky Table of Contents & Legal Navigation */}
						<aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
							<div className="rounded-xl border border-border/70 bg-muted/20 p-5 sm:p-6">
								<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-forest-surface block mb-3.5">
									Contents
								</span>
								<nav aria-label="Document sections" className="space-y-2">
									{doc.sections.map((section, idx) => (
										<a
											key={idx}
											href={`#section-${idx + 1}`}
											className="block text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors leading-snug py-0.5"
										>
											{section.heading}
										</a>
									))}
								</nav>
							</div>

							{relatedDocs.length > 0 && (
								<div className="rounded-xl border border-border/70 bg-card p-5 sm:p-6">
									<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground block mb-3">
										Governance &amp; Legal
									</span>
									<ul className="space-y-2">
										{relatedDocs.map((item) => {
											const isCurrent = item.slug === activeSlug;
											return (
												<li key={item.slug}>
													<Link
														href={item.href}
														className={`flex items-center justify-between text-xs sm:text-sm py-1.5 px-2.5 rounded-lg transition-colors ${
															isCurrent
																? "bg-forest text-white font-semibold"
																: "text-muted-foreground hover:text-foreground hover:bg-muted/60"
														}`}
													>
														<span>{item.label}</span>
														<HugeiconsIcon
															icon={ArrowRight01Icon}
															strokeWidth={2}
															className="size-3.5 opacity-70"
														/>
													</Link>
												</li>
											);
										})}
									</ul>
								</div>
							)}

							<div className="rounded-xl bg-forest text-white p-5 sm:p-6 border border-forest-surface">
								<div className="flex items-center gap-2.5 mb-2.5">
									<HugeiconsIcon
										icon={ShieldCheckIcon}
										strokeWidth={2}
										className="size-4 text-primary shrink-0"
									/>
									<span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
										Procurement &amp; Legal Desk
									</span>
								</div>
								<p className="text-xs sm:text-sm text-forest-muted leading-relaxed mb-4">
									Need our Mutual NDA, Data Processing Addendum (DPA), or Master Services Agreement template for vendor review?
								</p>
								<a
									href={`mailto:${contactEmail}`}
									className="text-xs font-mono font-semibold text-white hover:text-primary transition-colors block mb-3"
								>
									{contactEmail}
								</a>
								<Link
									href="/contact?intent=security"
									className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
								>
									<span>Request Governance Pack</span>
									<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
								</Link>
							</div>
						</aside>

						{/* Right Main Legal Document Body */}
						<article className="lg:col-span-8 divide-y divide-border/60">
							{doc.sections.map((section, idx) => (
								<section
									key={idx}
									id={`section-${idx + 1}`}
									className="py-8 first:pt-0 last:pb-0 scroll-mt-28"
								>
									<h2 className="text-lg sm:text-xl font-bold font-heading tracking-[-0.005em] text-foreground mb-4">
										{section.heading}
									</h2>
									<div className="space-y-4">
										{section.body.map((paragraph, pIdx) => (
											<p
												key={pIdx}
												className="text-sm sm:text-[15.5px] text-muted-foreground leading-relaxed"
											>
												{paragraph}
											</p>
										))}
									</div>
								</section>
							))}
						</article>
					</div>
				</div>
			</section>
		</div>
	);
}

export default LegalDocumentView;
