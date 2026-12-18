"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	ArrowRight01Icon,
	ShieldCheckIcon,
	Tick01Icon,
} from "@hugeicons/core-free-icons";
import { Label } from "@workspace/ui/components/label";
import { cn } from "@workspace/ui/lib/utils";

type RegimeId = "soc2-iso" | "pci" | "hipaa" | "uk-gdpr";
type DataClassId = "standard-pii" | "cardholder" | "phi" | "uk-tax";
type AccessPatternId = "client-vdi" | "sso-mfa" | "ip-vpn";

const REGIMES: {
	id: RegimeId;
	label: string;
	code: string;
	summary: string;
	artifacts: string[];
	wingRequirement: string;
}[] = [
	{
		id: "soc2-iso",
		label: "SaaS & Enterprise",
		code: "ISO 27001-Aligned + GDPR",
		summary: "General B2B customer support, Tier 1–2 tech helpdesk, and SaaS operations.",
		artifacts: [
			"Information Security & Access Control Policy (under NDA)",
			"Clean-Desk & Endpoint Hardening Control Matrix",
			"Standard Mutual NDA & Data Processing Addendum (DPA)",
			"Business Continuity & Dual-ISP Failover Summary",
		],
		wingRequirement: "Managed Locked Workstation or Access-Controlled Floor",
	},
	{
		id: "pci",
		label: "Fintech & Payments",
		code: "PCI-Safe Workflows + KYC",
		summary: "Card disputes, chargebacks, merchant KYB, and billing support queues.",
		artifacts: [
			"Clean-Desk Physical Floor & Device-Restriction Policy",
			"Pause-and-Resume Call Masking & Redaction SOP",
			"Staff Background Screening & NDA Compliance Summary",
			"ISO 27001-Aligned Controls & Quarterly Access Audit Log",
		],
		wingRequirement: "Access-Controlled Paperless Clean-Desk Floor Required",
	},
	{
		id: "hipaa",
		label: "Healthcare & MedTech",
		code: "HIPAA Privacy Controls",
		summary: "Patient intake, scheduling, prior authorizations, and medical billing.",
		artifacts: [
			"Business Associate Agreement (BAA) & Mutual NDA",
			"Annual Workforce Privacy & Security Training Records",
			"Screen-Only VDI / Zero-Local-Storage Patient Zone Spec",
			"Incident Escalation & Breach Notification Protocol",
		],
		wingRequirement: "Isolated Clean-Desk Floor + Signed BAA Before Go-Live",
	},
	{
		id: "uk-gdpr",
		label: "UK Accountancy & Finance",
		code: "UK GDPR + HMRC Confidentiality",
		summary: "MTD VAT, CT600, SA100, PAYE/RTI, and UK statutory year-end accounts.",
		artifacts: [
			"UK GDPR International Data Transfer Addendum (IDTA) & DPA",
			"Dual-Review Working Paper Access & Ledger Segregation Matrix",
			"Zero-Local-Download Cloud Ledger & VPN Security Spec",
			"Employee Background Screening & Confidentiality Deeds",
		],
		wingRequirement: "UK-Aligned Clean-Desk or Hardware-Locked VDI Workspace",
	},
];

const DATA_CLASSES: {
	id: DataClassId;
	label: string;
	maskingControl: string;
}[] = [
	{
		id: "standard-pii",
		label: "Customer PII & Tickets",
		maskingControl: "Role-based CRM field masking + zero CSV/bulk export rights",
	},
	{
		id: "cardholder",
		label: "Payment / Cardholder Data",
		maskingControl: "Pause-and-resume call recording + tokenized PAN redaction",
	},
	{
		id: "phi",
		label: "Protected Health Info (PHI)",
		maskingControl: "Zero local clipboard/screenshot + EHR screen-only VDI stream",
	},
	{
		id: "uk-tax",
		label: "UK Ledger & HMRC Filings",
		maskingControl: "Zero local file downloads; working papers stay inside client cloud suite",
	},
];

const ACCESS_PATTERNS: {
	id: AccessPatternId;
	label: string;
	tunnelStep: string;
	setupWindow: string;
}[] = [
	{
		id: "client-vdi",
		label: "Client VDI / Citrix / AWS WorkSpaces",
		tunnelStep: "Aura Hardened Endpoint → Encrypted VDI Session (No Local Storage)",
		setupWindow: "24–48 hours provisioning",
	},
	{
		id: "sso-mfa",
		label: "Okta / Entra ID SSO + Hardware MFA",
		tunnelStep: "SAML 2.0 / OIDC SSO + FIDO2 MFA → Least-Privilege Helpdesk RBAC",
		setupWindow: "Same-day role binding",
	},
	{
		id: "ip-vpn",
		label: "IP-Allowlisted Enterprise VPN",
		tunnelStep: "Dedicated Static Egress IPs → Split-Disabled Client VPN Tunnel",
		setupWindow: "24–72 hours firewall allowlist",
	},
];

export function TrustSelfAuditPanel() {
	const [regimeId, setRegimeId] = React.useState<RegimeId>("soc2-iso");
	const [dataClassId, setDataClassId] = React.useState<DataClassId>("standard-pii");
	const [accessId, setAccessId] = React.useState<AccessPatternId>("sso-mfa");

	const regime = REGIMES.find((r) => r.id === regimeId) ?? REGIMES[0]!;
	const dataClass = DATA_CLASSES.find((d) => d.id === dataClassId) ?? DATA_CLASSES[0]!;
	const access = ACCESS_PATTERNS.find((a) => a.id === accessId) ?? ACCESS_PATTERNS[0]!;

	const securityPacketSummary = `Compliance Self-Audit: Regime=${regime.code}; Data=${dataClass.label}; Access=${access.label}; Required Wing=${regime.wingRequirement}.`;
	const packetHref = `/contact?intent=security&estimate=${encodeURIComponent(
		securityPacketSummary
	)}`;

	return (
		<section
			id="compliance-checker"
			className="w-full py-20 sm:py-24 bg-muted/25 border-b border-border/60 scroll-mt-20"
		>
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="max-w-2xl mb-12">
					<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
						Interactive Trust Assessment
					</span>
					<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2] mb-3">
						Verify our technical controls for your regulatory scope.
					</h2>
					<p className="text-base text-muted-foreground leading-relaxed">
						Select your compliance framework, data classification, and access architecture to
						preview exact endpoint safeguards and pre-fill your NDA compliance packet request.
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
					{/* ── Left: Interactive Selector Matrix ── */}
					<div className="lg:col-span-7 rounded-xl border border-border/75 bg-card p-6 sm:p-8 space-y-7">
						<div className="space-y-3">
							<Label>1. Regulatory &amp; Compliance Regime</Label>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
								{REGIMES.map((item) => {
									const active = item.id === regimeId;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => setRegimeId(item.id)}
											className={cn(
												"rounded-lg border p-3.5 text-left transition-colors cursor-pointer",
												active
													? "border-forest bg-forest text-white"
													: "border-border/75 bg-background hover:border-foreground/30"
											)}
										>
											<span
												className={cn(
													"block font-mono text-[10px] font-bold uppercase tracking-wider mb-1",
													active ? "text-primary" : "text-forest-surface"
												)}
											>
												{item.code}
											</span>
											<span className="block text-sm font-semibold">{item.label}</span>
											<span
												className={cn(
													"block text-xs mt-1 leading-snug",
													active ? "text-forest-muted" : "text-muted-foreground"
												)}
											>
												{item.summary}
											</span>
										</button>
									);
								})}
							</div>
						</div>

						<div className="space-y-3">
							<Label>2. Highest Sensitivity Data Handled</Label>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
								{DATA_CLASSES.map((item) => {
									const active = item.id === dataClassId;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => setDataClassId(item.id)}
											className={cn(
												"rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer",
												active
													? "border-forest bg-forest text-white"
													: "border-border/75 bg-background hover:border-foreground/30"
											)}
										>
											<span className="block text-xs sm:text-sm font-semibold">
												{item.label}
											</span>
										</button>
									);
								})}
							</div>
						</div>

						<div className="space-y-3">
							<Label>3. Preferred Identity &amp; Network Architecture</Label>
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
								{ACCESS_PATTERNS.map((item) => {
									const active = item.id === accessId;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => setAccessId(item.id)}
											className={cn(
												"rounded-lg border px-3.5 py-3 text-left transition-colors cursor-pointer",
												active
													? "border-forest bg-forest text-white"
													: "border-border/75 bg-background hover:border-foreground/30"
											)}
										>
											<span className="block text-xs font-semibold leading-snug">
												{item.label}
											</span>
											<span
												className={cn(
													"block font-mono text-[10px] mt-1",
													active ? "text-primary" : "text-muted-foreground"
												)}
											>
												{item.setupWindow}
											</span>
										</button>
									);
								})}
							</div>
						</div>
					</div>

					{/* ── Right: Control Posture Output Card ── */}
					<div className="lg:col-span-5 rounded-xl bg-forest text-white p-7 sm:p-8 flex flex-col justify-between border border-forest-surface">
						<div className="space-y-5">
							<div className="flex items-center gap-3">
								<div className="flex size-10 items-center justify-center rounded-lg bg-forest-surface text-primary shrink-0">
									<HugeiconsIcon icon={ShieldCheckIcon} strokeWidth={2} className="size-5" />
								</div>
								<div>
									<span className="font-mono text-[10px] uppercase tracking-widest text-primary block">
										Matched Control Posture
									</span>
									<span className="font-heading text-base font-medium text-white">
										{regime.code}
									</span>
								</div>
							</div>

							<div className="rounded-lg border border-white/12 bg-white/[0.03] p-4 space-y-2.5 text-xs">
								<div>
									<span className="font-mono text-[10px] uppercase tracking-wider text-forest-muted block">
										Environment Policy
									</span>
									<span className="font-semibold text-white mt-0.5 block">
										{regime.wingRequirement}
									</span>
								</div>
								<div className="border-t border-white/10 pt-2.5">
									<span className="font-mono text-[10px] uppercase tracking-wider text-forest-muted block">
										Data Masking Control
									</span>
									<span className="text-white/90 mt-0.5 block leading-relaxed">
										{dataClass.maskingControl}
									</span>
								</div>
								<div className="border-t border-white/10 pt-2.5">
									<span className="font-mono text-[10px] uppercase tracking-wider text-forest-muted block">
										Zero-Trust Data Path
									</span>
									<span className="font-mono text-[11px] text-primary mt-0.5 block leading-relaxed">
										{access.tunnelStep}
									</span>
								</div>
							</div>

							<div>
								<span className="font-mono text-[10px] uppercase tracking-widest text-forest-muted block mb-2.5">
									Included Security Packet Artifacts (24h Under NDA)
								</span>
								<ul className="space-y-2">
									{regime.artifacts.map((artifact) => (
										<li key={artifact} className="flex items-start gap-2 text-xs text-white/90">
											<HugeiconsIcon
												icon={Tick01Icon}
												strokeWidth={2.2}
												className="size-3.5 text-primary shrink-0 mt-0.5"
											/>
											<span>{artifact}</span>
										</li>
									))}
								</ul>
							</div>
						</div>

						<div className="pt-6 space-y-2.5">
							<Link
								href={packetHref}
								className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors"
							>
								<span>Request Tailored Compliance Packet</span>
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Link>
							<Link
								href="/status"
								className="w-full inline-flex items-center justify-center rounded-lg border border-white/18 bg-white/[0.03] px-5 py-2.5 text-xs font-mono font-semibold text-white hover:bg-white/10 transition-colors"
							>
								Inspect Continuity &amp; SLA Math &rarr;
							</Link>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
