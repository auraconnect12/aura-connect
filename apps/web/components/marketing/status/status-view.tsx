import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	ArrowRight01Icon,
	ShieldCheckIcon,
	Tick01Icon,
} from "@hugeicons/core-free-icons";
import type { StatusPagePayload } from "@workspace/db";
import { SlaDowntimeCalculator } from "./sla-downtime-calculator";

const INFRASTRUCTURE_PILLARS = [
	{
		code: "01 // VOICE & TELEPHONY",
		name: "Omnichannel Voice & SIP Trunking",
		status: "Operational",
		redundancy: "Dual-Carrier Failover · Sub-25s Answer Target",
		detail:
			"Direct cloud CCaaS integration (Genesys, Talkdesk, Amazon Connect, Aircall) with automatic carrier rerouting and zero-recording PCI pause-and-resume controls.",
	},
	{
		code: "02 // WORKSPACE & ACCESS",
		name: "Zero-Trust VDI & Identity Gateways",
		status: "Operational",
		redundancy: "SSO / FIDO2 MFA · IP-Allowlisted Tunnels",
		detail:
			"Hardware-locked thin clients and managed endpoints operating inside client Citrix/AWS WorkSpaces or SAML SSO sessions with disabled USB and clipboard export.",
	},
	{
		code: "03 // FINANCE & ACCOUNTANCY",
		name: "Global Finance & Specialized Accountancy Ledgers",
		status: "Operational",
		redundancy: "GDPR & Privacy Controls · Dual-Review Working Papers",
		detail:
			"Dedicated AP/AR reconciliation, international bookkeeping, and specialized UK statutory/MTD workflows running natively inside client cloud ledgers with zero local document storage.",
	},
	{
		code: "04 // QA & REPORTING",
		name: "Weekly Calibration & Quality Reviews",
		status: "Operational",
		redundancy: "95%+ QA Benchmark · Weekly Client Syncs",
		detail:
			"Structured weekly QA scorecards, schedule adherence tracking, and documented shift handover logs keeping delivery transparent across every shift.",
	},
];

const CONTINUITY_WINDOWS = [
	{
		window: "00:00 – 08:00 UTC",
		coverage: "APAC & Gulf Primary Coverage",
		sla: "Live Tier-1/2 + Overnight US Overflow",
	},
	{
		window: "08:00 – 16:00 UTC",
		coverage: "UK & EMEA Business Window",
		sla: "UK Accountancy, Fintech & Multilingual CX",
	},
	{
		window: "16:00 – 24:00 UTC",
		coverage: "Americas Business Window",
		sla: "North American Voice, SDR & SaaS Escalations",
	},
];

const ESCALATION_TIERS = [
	{
		severity: "P1 // CRITICAL",
		scope: "Queue outage, carrier disruption, or suspected security anomaly",
		ackSla: "< 15 minutes",
		remediation: "Immediate shift failover activation & executive client notice",
	},
	{
		severity: "P2 // HIGH",
		scope: "Unexpected >35% volume spike or localized ISP degradation",
		ackSla: "< 30 minutes",
		remediation: "Backup ISP switch + cross-trained reserve pod reallocation",
	},
	{
		severity: "P3 // STANDARD",
		scope: "Macro variance, workflow SOP clarification, or tooling permission request",
		ackSla: "< 4 hours",
		remediation: "QA Lead calibration update & shift-wide brief within 24 hours",
	},
];

export function StatusView({
	systemStatusText = "Operations Status: All Shifts Active",
	content,
	visibility,
}: {
	systemStatusText?: string;
	content?: StatusPagePayload;
	visibility?: {
		pillars?: boolean;
		slaCalculator?: boolean;
		shiftsAndEscalation?: boolean;
	};
}) {
	const showPillars = visibility?.pillars !== false;
	const showSlaCalculator = visibility?.slaCalculator !== false;
	const showShifts = visibility?.shiftsAndEscalation !== false;
	const pillars = content?.pillars?.length ? content.pillars : INFRASTRUCTURE_PILLARS;
	const windows = content?.continuityWindows?.length
		? content.continuityWindows
		: CONTINUITY_WINDOWS;
	const tiers = content?.escalationTiers?.length
		? content.escalationTiers
		: ESCALATION_TIERS;

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Operational Governance & Continuity Header ── */}
			<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
						<div className="max-w-3xl">
							<div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 mb-5">
								<span className="size-2 rounded-full bg-emerald-500" />
								<span className="font-mono text-xs font-semibold text-foreground">
									{systemStatusText}
								</span>
							</div>

							<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
								{content?.headline ||
									"Operations continuity, service governance & redundancy standards."}
							</h1>
							<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
								{content?.subtext ||
									"How Aura Connect maintains reliable 24/7 customer operations, dual-ISP connectivity, and clear incident escalation protocols—with transparent weekly reporting."}
							</p>
						</div>

						<div className="flex flex-wrap items-center gap-3 shrink-0">
							<Link
								href="/security"
								className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors"
							>
								<HugeiconsIcon icon={ShieldCheckIcon} strokeWidth={2} className="size-4 text-forest-surface" />
								<span>Trust &amp; Security Center</span>
							</Link>
							<Link
								href="/contact?intent=security"
								className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
							>
								<span>Request BCP Packet</span>
								<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
							</Link>
						</div>
					</div>
				</div>
			</section>

			{/* ── 2. Service Infrastructure Posture Ledger ── */}
			{showPillars && (
			<section className="w-full py-16 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-2xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-3 block">
							Operational Architecture
						</span>
						<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.2]">
							Four continuity pillars governing every client deployment.
						</h2>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border/75">
						{pillars.map((pillar) => (
							<div
								key={pillar.code}
								className="p-7 sm:p-9 border-r border-b border-border/75 bg-card flex flex-col justify-between"
							>
								<div>
									<div className="flex flex-wrap items-center justify-between gap-2 mb-4">
										<span className="font-mono text-xs font-bold tracking-widest text-forest-surface">
											{pillar.code}
										</span>
										<span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
											<HugeiconsIcon icon={Tick01Icon} strokeWidth={2.5} className="size-3" />
											<span>{pillar.status}</span>
										</span>
									</div>
									<h3 className="text-lg font-medium font-heading text-foreground tracking-normal mb-2">
										{pillar.name}
									</h3>
									<p className="font-mono text-xs text-forest-surface mb-3">
										{pillar.redundancy}
									</p>
									<p className="text-sm text-muted-foreground leading-relaxed">
										{pillar.detail}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>
			</section>
			)}

			{/* ── 3. Interactive SLA Downtime & Response Math Calculator ── */}
			{showSlaCalculator && (
			<section className="w-full py-16 sm:py-24 bg-muted/25 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<SlaDowntimeCalculator />
				</div>
			</section>
			)}

			{/* ── 4. 24-Hour Timezone Shifts & Incident Escalation SLAs (Dark Forest) ── */}
			{showShifts && (
			<section className="w-full bg-forest text-white py-20 sm:py-24">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 space-y-16">
					<div>
						<div className="max-w-2xl mb-10">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary mb-3 block">
								Follow-the-Sun Continuity
							</span>
							<h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em] text-white leading-[1.2]">
								Synchronized 24-hour UTC shift handovers.
							</h2>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-3 border-y border-white/12 divide-y md:divide-y-0 md:divide-x divide-white/12">
							{windows.map((item) => (
								<div key={item.window} className="py-7 md:px-7 first:pl-0 last:pr-0">
									<span className="font-mono text-xs font-bold text-primary block mb-2">
										{item.window}
									</span>
									<h3 className="text-base sm:text-lg font-medium font-heading text-white mb-1.5">
										{item.coverage}
									</h3>
									<p className="text-sm text-forest-muted">{item.sla}</p>
								</div>
							))}
						</div>
					</div>

					<div>
						<div className="max-w-2xl mb-8">
							<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-primary mb-2 block">
								Incident Response Protocol
							</span>
							<h3 className="text-xl sm:text-2xl font-medium font-heading text-white">
								Contractual escalation &amp; failover response SLAs.
							</h3>
						</div>

						<div className="border-t border-white/12 divide-y divide-white/12">
							{tiers.map((tier) => (
								<div
									key={tier.severity}
									className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline"
								>
									<span className="md:col-span-2 font-mono text-xs font-bold text-primary">
										{tier.severity}
									</span>
									<span className="md:col-span-5 text-sm text-white/90">{tier.scope}</span>
									<span className="md:col-span-2 font-mono text-xs font-semibold text-white">
										Ack: {tier.ackSla}
									</span>
									<span className="md:col-span-3 text-xs text-forest-muted">
										{tier.remediation}
									</span>
								</div>
							))}
						</div>
					</div>
				</div>
			</section>
			)}
		</div>
	);
}
