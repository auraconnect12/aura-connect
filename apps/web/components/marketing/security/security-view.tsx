import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ShieldCheckIcon } from "@hugeicons/core-free-icons";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { CtaSection } from "@/components/marketing/home/cta-section";
import { TrustSelfAuditPanel } from "./trust-self-audit";
import type { SecurityPagePayload } from "@workspace/db";

const CERTIFICATIONS = [
	{
		code: "GLOBAL PRIVACY (GDPR & CCPA)",
		scope: "Cross-Border Data Protection & DPAs",
		cadence: "Standard Contractual Clauses & DPA Ready",
		detail:
			"Role-based least-privilege access, signed Data Processing Agreements, strict retention rules, and compliant cross-border data handling for global clients.",
	},
	{
		code: "ISO 27001-ALIGNED",
		scope: "Information Security Controls",
		cadence: "Documented ISMS & Quarterly Access Audits",
		detail:
			"Structured risk reviews, encrypted network tunnels, hardware-enforced MFA, and audited physical and digital access policies.",
	},
	{
		code: "HIPAA WORKFLOWS",
		scope: "Healthcare & Patient Privacy",
		cadence: "BAA Readiness & Annual Privacy Training",
		detail:
			"Isolated patient-care workstations, screen-only EHR access with zero local caching, and mandatory staff privacy training.",
	},
	{
		code: "PCI-SAFE HANDLING",
		scope: "Payment & Billing Operations",
		cadence: "Clean-Desk Enforcement & Masked Audio",
		detail:
			"Pause-and-resume payment masking, tokenized dispute handling, and strict paperless clean-desk floor policies.",
	},
];

const SECURITY_CONTROLS = [
	{
		number: "01 // PHYSICAL FACILITIES",
		title: "Clean-Desk Delivery Floors",
		detail:
			"Access-controlled operations floors, personal device locker rules outside active zones, CCTV monitoring, and zero-paper workstation policies.",
	},
	{
		number: "02 // ENDPOINT & NETWORK",
		title: "Locked Managed Workspaces",
		detail:
			"Company-managed workstations with disabled USB ports, blocked local downloads, SSO/MFA login, and IP-allowlisted private VPN tunnels.",
	},
	{
		number: "03 // CONTINUITY",
		title: "Redundant Connectivity & Power",
		detail:
			"Dual-carrier fiber uplinks, automatic power backup, and structured shift handover protocols across UK, EU, US, and Gulf hours.",
	},
];

const PROCUREMENT_FAQS = [
	{
		q: "Can Aura operate strictly inside our existing VPN, SSO, and virtual desktop environment?",
		a: "Yes. Every dedicated team can work natively inside your identity provider, Citrix/AWS WorkSpaces VDI, or IP-restricted admin portal so customer data never resides on local endpoints.",
	},
	{
		q: "What security documentation do you share during client onboarding and procurement?",
		a: "Under mutual NDA, we share our Information Security Policy, Clean-Desk & Endpoint Control Matrix, Data Processing Agreement (DPA), staff screening standards, and Business Continuity Plan within 24 hours.",
	},
	{
		q: "How are remote roles secured compared to on-site clean-desk teams?",
		a: "Sensitive financial, UK tax, and healthcare workflows run inside our access-controlled delivery floors. Approved remote roles operate on locked company-managed hardware with MFA and restricted network access.",
	},
	{
		q: "What happens if there is an ISP outage or regional power disruption?",
		a: "Our delivery center runs on dual-carrier fiber lines with automatic failover and uninterrupted backup power, paired with documented shift continuity plans so live customer queues stay protected.",
	},
];

export function SecurityView({
	content,
	visibility,
}: {
	content?: SecurityPagePayload;
	visibility?: {
		frameworks?: boolean;
		trustAudit?: boolean;
		controls?: boolean;
		faqs?: boolean;
	};
}) {
	const certs = content?.certifications?.length ? content.certifications : CERTIFICATIONS;
	const ctrls = content?.controls?.length ? content.controls : SECURITY_CONTROLS;
	const faqs = content?.procurementFaqs?.length ? content.procurementFaqs : PROCUREMENT_FAQS;
	const showFrameworks = visibility?.frameworks !== false;
	const showTrustAudit = visibility?.trustAudit !== false;
	const showControls = visibility?.controls !== false;
	const showFaqs = visibility?.faqs !== false;

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Architectural Trust Hero ── */}
			<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
						<div className="lg:col-span-7">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
								{content?.eyebrow || "Trust & Governance"}
							</span>
							<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] xl:text-[2.95rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-6">
								{content?.headline ||
									"Practical data security built to clear client reviews cleanly."}
							</h1>
							<p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
								{content?.subtext ||
									"Strict clean-desk rules, locked managed workstations, NDA governance, and GDPR-, ISO 27001-, HIPAA-, and PCI-aligned workflows enforced across every shift."}
							</p>
							<div className="flex flex-wrap items-center gap-3.5">
								<Link
									href="/contact?intent=security"
									className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
								>
									<span>{content?.primaryCta || "Request Security Overview"}</span>
									<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
								</Link>
								<Link
									href="/status"
									className="inline-flex items-center rounded-lg border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-muted transition-colors"
								>
									Operations &amp; Continuity
								</Link>
								<Link
									href="/industries"
									className="inline-flex items-center rounded-lg border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-muted transition-colors"
								>
									View Regulated Verticals
								</Link>
							</div>
						</div>

						<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 border border-forest-surface">
							<div className="flex items-center gap-3 mb-5">
								<div className="flex size-10 items-center justify-center rounded-lg bg-forest-surface text-primary">
									<HugeiconsIcon icon={ShieldCheckIcon} strokeWidth={2} className="size-5" />
								</div>
								<div>
									<span className="font-mono text-[10px] uppercase tracking-widest text-primary block">
										Security Posture
									</span>
									<span className="font-heading text-base font-medium tracking-normal text-white">
										Managed Endpoint &amp; Floor Controls
									</span>
								</div>
							</div>

							<div className="divide-y divide-white/12 border-y border-white/12 text-xs sm:text-sm">
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Client Access Support</span>
									<span className="font-mono font-semibold text-white">VPN · SSO · VDI</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Background Screening</span>
									<span className="font-mono font-semibold text-white">100% Pre-Onboarding</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Clean-Desk Enforcement</span>
									<span className="font-mono font-semibold text-white">Access-Controlled Floor</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Security Policy Pack</span>
									<span className="font-mono font-semibold text-primary">Within 24 Hours</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── 2. Certifications Hairline Ledger ── */}
			{showFrameworks && (
			<section className="w-full py-20 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Security Frameworks
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2]">
							Documented privacy and access controls enforced across every shift.
						</h2>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border/70">
						{certs.map((cert) => (
							<div
								key={cert.code}
								className="p-7 sm:p-9 border-r border-b border-border/70 flex flex-col justify-between"
							>
								<div>
									<div className="flex items-center justify-between gap-4 mb-4">
										<span className="font-mono text-sm font-bold tracking-wider text-forest-surface">
											{cert.code}
										</span>
										<span className="font-mono text-[11px] text-muted-foreground">
											{cert.cadence}
										</span>
									</div>
									<h3 className="text-lg font-medium font-heading tracking-normal text-foreground mb-2.5">
										{cert.scope}
									</h3>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{cert.detail}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>
			)}

			{/* ── 3. Interactive Trust Center & Compliance Self-Audit ── */}
			{showTrustAudit && <TrustSelfAuditPanel />}

			{/* ── 4. Infrastructure Controls (Dark Forest Band) ── */}
			{showControls && (
			<section className="w-full bg-forest text-white py-20 sm:py-24 border-b border-white/10">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary mb-3 block">
							Facility &amp; Endpoint Architecture
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-white leading-[1.2]">
							Layered physical, logical, and continuity protection.
						</h2>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-3 border-y border-white/12 divide-y lg:divide-y-0 lg:divide-x divide-white/12">
						{ctrls.map((ctrl) => (
							<div key={ctrl.number} className="p-7 sm:p-9">
								<span className="font-mono text-xs font-bold tracking-widest text-primary block mb-4">
									{ctrl.number}
								</span>
								<h3 className="text-lg font-medium font-heading tracking-normal text-white mb-3">
									{ctrl.title}
								</h3>
								<p className="text-sm text-forest-muted leading-relaxed">
									{ctrl.detail}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>
			)}

			{/* ── 5. Procurement Security FAQ (@workspace/ui Accordion) ── */}
			{showFaqs && (
			<section className="w-full py-20 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
					<div className="mb-10">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-2 block">
							InfoSec &amp; Procurement Review
						</span>
						<h2 className="text-xl sm:text-2xl font-medium font-heading tracking-normal text-foreground">
							Common Enterprise Security Questions
						</h2>
					</div>

					<Accordion className="border-t border-border/70">
						{faqs.map((item, idx) => (
							<AccordionItem key={item.q} value={`sec-faq-${idx}`}>
								<AccordionTrigger className="py-5 text-base font-semibold font-sans text-foreground">
									{item.q}
								</AccordionTrigger>
								<AccordionContent className="pb-5 text-sm text-muted-foreground leading-relaxed">
									{item.a}
								</AccordionContent>
							</AccordionItem>
						))}
					</Accordion>
				</div>
			</section>
			)}

			<CtaSection />
		</div>
	);
}

export default SecurityView;
