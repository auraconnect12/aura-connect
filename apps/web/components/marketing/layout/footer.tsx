import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import type { SiteSettingsPayload } from "@workspace/db";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { BrandLogo } from "./brand-logo";
import { SocialPlatformIcon } from "./social-icon";

// ── Footer Navigation Links ────────────────────────────────────────
const FOOTER_NAV = {
	services: [
		{ label: "Customer Experience", href: "/services/customer-experience" },
		{ label: "Lead Generation", href: "/services/lead-generation" },
		{ label: "Technical Support", href: "/services/technical-support" },
		{ label: "Back-Office Operations", href: "/services/back-office-operations" },
		{ label: "Finance & Specialized Ops", href: "/services/finance-operations" },
		{ label: "HR & Business Support", href: "/services/hr-business-support" },
		{ label: "Digital & Creative Services", href: "/services/digital-creative" },
		{ label: "UK Accountancy", href: "/services/uk-accountancy" },
	],
	industries: [
		{ label: "Fintech & Banking", href: "/industries/fintech" },
		{ label: "HealthTech & MedTech", href: "/industries/healthcare" },
		{ label: "E-Commerce & Retail", href: "/industries/ecommerce" },
		{ label: "SaaS & Enterprise Tech", href: "/industries/saas" },
		{ label: "Logistics & Supply Chain", href: "/industries/logistics" },
		{ label: "Travel & Hospitality", href: "/industries/travel" },
	],
	company: [
		{ label: "About Us", href: "/about" },
		{ label: "Case Studies", href: "/case-studies" },
		{ label: "Security & Trust Center", href: "/security" },
		{ label: "Erlang-C Capacity Planner", href: "/capacity-planner" },
		{ label: "Operations & Continuity", href: "/status" },
		{ label: "Careers", href: "/careers" },
		{ label: "Contact Operations", href: "/contact" },
	],
	compliance: [
		"GDPR & CCPA Ready",
		"ISO 27001-Aligned",
		"Clean-Desk Protocols",
		"NDA & Role-Based Access",
	],
};

export interface FooterGlobalContent {
	brandName?: string;
	tagline?: string;
	footerSummary?: string;
	systemStatusText?: string;
	contactEmail?: string;
}

export function MarketingFooter({
	global,
	settings,
}: {
	global?: FooterGlobalContent;
	settings?: SiteSettingsPayload;
}) {
	const brand = (global?.brandName || "aura").toLowerCase();
	const tagline =
		global?.tagline || "Dedicated Customer Operations & Modern BPO Partner";
	const footerSummary =
		global?.footerSummary ||
		"Dedicated customer care teams, technical helpdesks, UK accountancy specialists, and back-office operations built for growing global brands.";
	const systemStatusText =
		global?.systemStatusText || "Operations Status: All Shifts Active";

	const pages = settings?.visibility?.pages;
	const showServices = pages?.services !== false;
	const showIndustries = pages?.industries !== false;
	const showPlay = pages?.play !== false;
	const showCapacityPlanner = pages?.capacityPlanner !== false;
	const showStatus = pages?.status !== false;
	const showPrivacy = pages?.privacy !== false;
	const showTerms = pages?.terms !== false;
	const showCookies = pages?.cookies !== false;
	const showSecurity = pages?.security !== false;
	const filteredCompany = FOOTER_NAV.company.filter((item) => {
		if (item.href === "/about" && pages?.about === false) return false;
		if (item.href === "/case-studies" && pages?.caseStudies === false) return false;
		if (item.href === "/security" && !showSecurity) return false;
		if (item.href === "/capacity-planner" && !showCapacityPlanner) return false;
		if (item.href === "/status" && !showStatus) return false;
		if (item.href === "/blog" && pages?.blog === false) return false;
		if (item.href === "/careers" && pages?.careers === false) return false;
		if (item.href === "/contact" && pages?.contact === false) return false;
		return true;
	});

	const socials = settings ? settings.socials || [] : [];

	const footerContacts = settings?.contacts
		? settings.contacts.filter(
				(c) => c.kind === "phone" || c.kind === "email" || c.kind === "address"
			)
		: [
				{
					id: "fc-email",
					kind: "email" as const,
					label: "Contact Email",
					value: global?.contactEmail || "contact@auraconnectbpo.com",
				},
				{
					id: "fc-address",
					kind: "address" as const,
					label: "Office Address",
					value: "First Floor, Plaza No. 80, Block Y, Phase 3, DHA Lahore Cantt",
				},
			];
	const logoCentered = settings?.branding?.footerLogoAlign === "center";
	const bgColor = settings?.theme?.forestColor || "#0F1523";
	const primaryAccent = settings?.theme?.primaryColor || "#17ACBA";

	return (
		<footer
			className="w-full bg-[#0F1523] text-white pt-20 sm:pt-24 pb-24 sm:pb-28 overflow-hidden border-t border-white/10"
			style={{ backgroundColor: bgColor }}
			aria-labelledby="footer-heading"
		>
			<h2 id="footer-heading" className="sr-only">
				Footer
			</h2>

			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				{/* ── Top Grid: Brand & Structured Navigation Columns ── */}
				<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-10 lg:gap-8 pb-16 border-b border-white/10">
					{/* Brand Column (Span 4 on LG) */}
					<div className="col-span-2 md:col-span-4 lg:col-span-4 flex flex-col justify-between">
						<div>
							<Link
								href="/"
								className={`inline-flex items-center select-none group mb-4 ${
									logoCentered ? "w-full justify-center lg:justify-start" : ""
								}`}
							>
								<BrandLogo
									logoUrl={settings?.branding?.logoDarkUrl || "/logo/logo-light.svg"}
									alt={settings?.branding?.logoAlt || brand}
									brandName={brand}
									heightPx={settings?.branding?.footerLogoHeightPx || 44}
									textClassName="text-white transition-opacity group-hover:opacity-80"
								/>
							</Link>

							<p className="text-sm font-medium text-white/90 leading-snug mb-3">
								{tagline}
							</p>

							<p className="text-xs sm:text-sm text-white/60 leading-relaxed max-w-sm mb-5">
								{footerSummary}
							</p>

							{footerContacts.length > 0 && (
								<div className="space-y-1.5 mb-5 text-xs font-mono text-white/75">
									{footerContacts.map((c) => {
										const href =
											c.kind === "email"
												? `mailto:${c.value}`
												: c.kind === "phone"
													? `tel:${c.value.replace(/[^\d+]/g, "")}`
													: null;
										return (
											<div key={c.id}>
												<span className="text-white/45">{c.label}: </span>
												{href ? (
													<a
														href={href}
														className="hover:text-[#17ACBA] transition-colors"
													>
														{c.value}
													</a>
												) : (
													<span>{c.value}</span>
												)}
											</div>
										);
									})}
								</div>
							)}
						</div>

						{/* Certifications & Trust Pills */}
						<div className="pt-2">
							<span className="text-[11px] font-mono uppercase tracking-widest text-white/50 block mb-2.5">
								Enterprise Security &amp; Compliance
							</span>
							<div className="flex flex-wrap gap-2">
								{FOOTER_NAV.compliance.map((badge, idx) => (
									<span
										key={idx}
										className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-mono text-white/75"
									>
										<HugeiconsIcon
											icon={CheckmarkBadge01Icon}
											strokeWidth={2}
											className="size-3 text-[#17ACBA]"
										/>
										<span>{badge}</span>
									</span>
								))}
							</div>
						</div>
					</div>

					{/* Column 2: Services (Span 3 on LG) */}
					{showServices && (
						<div className="col-span-1 md:col-span-2 lg:col-span-3">
							<span className="text-xs font-mono uppercase tracking-widest text-[#17ACBA] font-semibold block mb-4">
								Services
							</span>
							<ul className="space-y-2.5">
								{FOOTER_NAV.services.map((item) => (
									<li key={item.label}>
										<Link
											href={item.href}
											className="text-xs sm:text-sm text-white/70 hover:text-white transition-colors duration-150 inline-block py-0.5"
										>
											{item.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					)}

					{/* Column 3: Industries (Span 3 on LG) */}
					{showIndustries && (
						<div className="col-span-1 md:col-span-2 lg:col-span-3">
							<span className="text-xs font-mono uppercase tracking-widest text-[#17ACBA] font-semibold block mb-4">
								Industries
							</span>
							<ul className="space-y-2.5">
								{FOOTER_NAV.industries.map((item) => (
									<li key={item.label}>
										<Link
											href={item.href}
											className="text-xs sm:text-sm text-white/70 hover:text-white transition-colors duration-150 inline-block py-0.5"
										>
											{item.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					)}

					{/* Column 4: Company & Links (Span 2 on LG) */}
					<div className="col-span-2 md:col-span-4 lg:col-span-2">
						<span className="text-xs font-mono uppercase tracking-widest text-[#17ACBA] font-semibold block mb-4">
							Company
						</span>
						<ul className="space-y-2.5">
							{filteredCompany.map((item) => (
								<li key={item.label}>
									<Link
										href={item.href}
										className="text-xs sm:text-sm text-white/70 hover:text-white transition-colors duration-150 inline-block py-0.5"
									>
										{item.label}
									</Link>
								</li>
							))}
							{showPlay && (
								<li>
									<Link
										href="/play"
										className="text-xs sm:text-sm text-[#17ACBA] hover:text-white transition-colors duration-150 inline-flex items-center gap-1.5 py-0.5 font-medium"
									>
										<span className="size-1.5 rounded-full bg-[#17ACBA]" />
										<span>Aura Lounge</span>
									</Link>
								</li>
							)}
						</ul>
					</div>
				</div>

				{/* ── Interactive Halftone Wordmark: "Connect" (Inside Max-Width Container) ── */}
				<div className="w-full my-6 sm:my-8 border-b border-white/10 relative overflow-hidden rounded-2xl">
					<HalftoneWordmarkFooter
						as="div"
						showNav={false}
						wordmark="Connect"
						palette={{
							background: bgColor,
							ink: "#F1F5F9",
							warm: primaryAccent,
						}}
						height="280px"
						crop={0}
						dotGap={6}
						radius={85}
						grain={0.35}
						interactive={true}
						fontFamily='Outfit, "Plus Jakarta Sans", sans-serif'
						fontWeight={800}
					/>
				</div>

				{/* ── Social Media Channels Row (Hidden until social links are added in CMS) ── */}
				{socials.length > 0 && (
					<div className="py-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/10">
						<div className="flex items-center gap-3">
							<span className="text-xs font-mono uppercase tracking-widest text-white/50">
								Follow {brand.toUpperCase()}:
							</span>
							<span className="text-xs text-white/80 font-medium">
								{tagline}
							</span>
						</div>

						<div className="flex items-center gap-2.5">
							{socials.map((social) => (
								<a
									key={social.id}
									href={social.url}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={social.label}
									className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/70 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200 active:translate-y-px"
								>
									<SocialPlatformIcon platform={social.platform} className="size-4" />
								</a>
							))}
						</div>
					</div>
				)}

				{/* ── Bottom Legal & Copyright Bar ── */}
				<div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
					<p>
						&copy; {new Date().getFullYear()} Aura Connect BPO. All rights reserved.
					</p>

					<div className="flex flex-wrap items-center gap-6">
						{showPlay && (
							<Link
								href="/play"
								className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-white/80 hover:border-[#17ACBA]/60 hover:text-white transition-colors"
							>
								<span className="size-1.5 rounded-full bg-[#17ACBA]" />
								<span>Take a break · Aura Lounge →</span>
							</Link>
						)}
						{showPrivacy && (
							<Link
								href="/privacy"
								className="hover:text-white transition-colors"
							>
								Privacy Policy
							</Link>
						)}
						{showTerms && (
							<Link
								href="/terms"
								className="hover:text-white transition-colors"
							>
								Terms &amp; Conditions
							</Link>
						)}
						{showSecurity && (
							<Link
								href="/security"
								className="hover:text-white transition-colors"
							>
								Security &amp; Trust
							</Link>
						)}
						{showCookies && (
							<Link
								href="/cookies"
								className="hover:text-white transition-colors"
							>
								Cookie Policy
							</Link>
						)}
						{showStatus && (
							<Link
								href="/status"
								className="flex items-center gap-1.5 pl-2 border-l border-white/10 text-white/75 hover:text-white transition-colors"
							>
								<span className="size-1.5 rounded-full bg-emerald-400" />
								<span className="font-mono text-[11px]">
									{systemStatusText}
								</span>
							</Link>
						)}
					</div>
				</div>
			</div>
		</footer>
	);
}

export default MarketingFooter;
