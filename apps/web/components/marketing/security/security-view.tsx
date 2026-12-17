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
		code: "SOC-2 TYPE II",
		scope: "Security, Availability & Confidentiality",
		cadence: "Audited semi-annually across all teams",
		detail:
			"Continuous independent attestation covering logical access controls, incident response SLAs, and change management.",
	},
	{
		code: "ISO 27001:2022",
		scope: "Information Security Management",
		cadence: "Certified global ISMS framework",
		detail:
			"Strict risk governance, encrypted data pipelines, and documented facility physical security procedures.",
	},
	{
		code: "HIPAA & HITECH",
		scope: "Protected Health Information (PHI)",
		cadence: "Annual compliance & BAA execution",
		detail:
			"Signed Business Associate Agreements, isolated VDI patient-care zones, and mandatory annual specialist privacy audits.",
	},
	{
		code: "PCI-DSS LEVEL 1",
		scope: "Cardholder & Payment Handling",
		cadence: "Quarterly ASV scans & annual RoC",
		detail:
			"Zero-recording pause-and-resume payment protocols, tokenized dispute evidence rooms, and clean-desk floor enforcement.",
	},
];

const SECURITY_CONTROLS = [
	{
		number: "01 // PHYSICAL FACILITIES",
		title: "Clean-Desk Delivery Wings",
		detail:
			"Biometric two-factor door airlocks, locked personal device lockers outside operations zones, 24/7 CCTV archival, and zero-paper / zero-personal-phone floor rules.",
	},
	{
		number: "02 // ENDPOINT & NETWORK",
		title: "Zero-Trust Virtual Workspaces",
		detail:
			"Hardened thin clients and managed enterprise laptops with disabled USB storage, disabled screen capture, SSO/MFA enforcement, and IP-allowlisted private tunnels.",
	},
	{
		number: "03 // CONTINUITY",
		title: "Multi-Hub Failover & Redundancy",
		detail:
			"Dual-carrier fiber uplinks, automatic power backup, and cross-regional shift mirroring across Americas, UK/EMEA, and APAC hours within 15 minutes.",
	},
];

const PROCUREMENT_FAQS = [
	{
		q: "Can Aura operate strictly inside our existing VPN, SSO, and virtual desktop environment?",
		a: "Yes. Every dedicated team can work natively inside your enterprise identity provider, Citrix/VDI workspace, or IP-restricted admin portal so raw customer data never resides on local Aura endpoints.",
	},
	{
		q: "Do you provide redacted SOC-2 Type II reports and penetration summaries before contract signing?",
		a: "Yes. Under mutual NDA, enterprise security and procurement committees receive our latest SOC-2 Type II bridge letter, ISO 27001 certificate, and annual network penetration executive summary within 24 hours.",
	},
	{
		q: "How are remote roles secured compared to on-site clean-desk teams?",
		a: "High-compliance financial (PCI-DSS) and clinical (HIPAA) queues run exclusively inside Aura's physical badge-restricted delivery wings. Eligible remote roles operate on locked company-managed hardware with hardware MFA and full endpoint telemetry.",
	},
	{
		q: "What happens if an operational hub experiences regional weather or ISP disruption?",
		a: "Because every core account has pre-mapped escalation SOPs across secondary hubs, traffic reroutes immediately to unaffected regional shifts under dual-ISP redundancy with zero interruption to contractual response SLAs.",
	},
];

export function SecurityView({ content }: { content?: SecurityPagePayload }) {
	const certs = content?.certifications?.length ? content.certifications : CERTIFICATIONS;
	const ctrls = content?.controls?.length ? content.controls : SECURITY_CONTROLS;
	const faqs = content?.procurementFaqs?.length ? content.procurementFaqs : PROCUREMENT_FAQS;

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
									"Enterprise security built to clear strict procurement on day one."}
							</h1>
							<p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
								{content?.subtext ||
									"Audited SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 safeguards enforced across every physical delivery floor, endpoint, and shift handover."}
							</p>
							<div className="flex flex-wrap items-center gap-3.5">
								<Link
									href="/contact?intent=security"
									className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm sm:text-base font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
								>
									<span>{content?.primaryCta || "Request Compliance Packet"}</span>
									<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
								</Link>
								<Link
									href="/status"
									className="inline-flex items-center rounded-lg border border-border bg-background px-6 py-3.5 text-sm sm:text-base font-medium text-foreground hover:bg-muted transition-colors"
								>
									Operations &amp; SLA Status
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
										Audit Posture
									</span>
									<span className="font-heading text-base font-medium tracking-normal text-white">
										100% Verified Endpoint Governance
									</span>
								</div>
							</div>

							<div className="divide-y divide-white/12 border-y border-white/12 text-xs sm:text-sm">
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Data Residency Options</span>
									<span className="font-mono font-semibold text-white">US · UK/EU · APAC</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Background Screening</span>
									<span className="font-mono font-semibold text-white">100% Pre-Academy</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Clean-Desk Enforcement</span>
									<span className="font-mono font-semibold text-white">Biometric &amp; Zero-Device</span>
								</div>
								<div className="py-3.5 flex justify-between gap-4">
									<span className="text-forest-muted">Security Packet Turnaround</span>
									<span className="font-mono font-semibold text-primary">Within 24 Hours</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* ── 2. Certifications Hairline Ledger ── */}
			<section className="w-full py-20 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Audited Frameworks
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2]">
							Independent attestations maintained across every operational shift.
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

			{/* ── 3. Interactive Trust Center & Compliance Self-Audit ── */}
			<TrustSelfAuditPanel />

			{/* ── 4. Infrastructure Controls (Dark Forest Band) ── */}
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

			{/* ── 5. Procurement Security FAQ (@workspace/ui Accordion) ── */}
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

			<CtaSection />
		</div>
	);
}

export default SecurityView;
