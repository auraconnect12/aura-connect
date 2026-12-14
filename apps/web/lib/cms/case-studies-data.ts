import type { CaseStudyRecord } from "./types";

export const CASE_STUDIES_CATALOG: CaseStudyRecord[] = [
	{
		id: "cs-01",
		slug: "paypulse-fraud-dispute-scale",
		number: "01",
		company: "PayPulse Global",
		industry: "Fintech & Banking",
		practice: "Back-Office Operations",
		title: "Scaling a 45-agent PCI-compliant fraud & KYB pod in 12 days.",
		summary:
			"Eliminated a 19-day weekend dispute backlog and lifted first-contact resolution to 98.2% inside a clean-desk London & Manila delivery pod.",
		headlineStat: "98.2%",
		headlineLabel: "First-Contact Resolution",
		deploymentTime: "12 Days",
		podSize: "45 FTE Dedicated Pod",
		challenge:
			"Rapid international card adoption caused PayPulse Global's dispute and merchant KYB queues to balloon over weekends. Temporary contractors lacked compliance fluency, leading to 19-day review delays and elevated chargeback write-offs.",
		solutionArchitecture:
			"Aura established a dual-hub clean-desk pod split between London EMEA (regulatory oversight & high-value disputes) and Manila (24/7 document verification & alert triage). Every specialist completed a 12-day Aura Academy PCI-DSS & representment sandbox certification before touching live queues.",
		beforeAfterMetrics: [
			{ metric: "First-Contact Resolution", before: "71.4%", after: "98.2%", delta: "+26.8 pts" },
			{ metric: "Weekend Dispute Backlog", before: "4,200+ cases", after: "0 backlog", delta: "-100%" },
			{ metric: "KYB Onboarding Turnaround", before: "19 days", after: "3.5 hours", delta: "99% faster" },
			{ metric: "Cost per Resolved Case", before: "$14.80", after: "$8.70", delta: "-41% cost" },
		],
		quote:
			"Aura scaled 45 dedicated fraud prevention specialists in under 12 days. Our first-contact resolution jumped to 98.2%, and our weekend ticket backlog was completely eliminated.",
		author: "Elena Rostova",
		role: "VP of Customer Operations, PayPulse Global",
	},
	{
		id: "cs-02",
		slug: "aerocloud-tier2-incident-triage",
		number: "02",
		company: "AeroCloud Systems",
		industry: "SaaS & Cloud Platforms",
		practice: "Technical Support",
		title: "Cutting Tier-2 cloud incident triage from 22 minutes to 45 seconds flat.",
		summary:
			"Deployed an ITIL-certified engineering helpdesk in Singapore and Remote cohorts to absorb webhook, SSO, and cluster escalations 24/7.",
		headlineStat: "45 sec",
		headlineLabel: "Median P1 Triage Time",
		deploymentTime: "14 Days",
		podSize: "18 FTE Technical Engineers",
		challenge:
			"AeroCloud's core software engineers were losing 30+ hours per week triaging customer SSO configuration errors, webhook retries, and rate-limit questions—slowing product sprints and missing enterprise 15-minute SLA commitments.",
		solutionArchitecture:
			"Aura recruited technically fluent Tier-2 engineers anchored out of Singapore APAC and remote EU/US overlap shifts. Operating natively inside AeroCloud's ticketing and observability workflows, the pod reproduces edge cases cleanly before any bug reaches core product engineering.",
		beforeAfterMetrics: [
			{ metric: "Critical Incident Triage", before: "22 mins", after: "45 secs", delta: "96% faster" },
			{ metric: "Engineering Escalation Volume", before: "44% of tickets", after: "9% of tickets", delta: "-35 pts" },
			{ metric: "Contractual SLA Adherence", before: "91.8%", after: "99.9%", delta: "+8.1 pts" },
			{ metric: "Tier-2 Customer CSAT", before: "86.0%", after: "97.8%", delta: "+11.8 pts" },
		],
		quote:
			"Their ITIL Tier-2 engineering pod integrated natively into our ticketing and observability pipelines. Critical infrastructure incident triage dropped from 22 minutes to 45 seconds flat.",
		author: "Marcus Vance",
		role: "Chief Technology Officer, AeroCloud Systems",
	},
	{
		id: "cs-03",
		slug: "nordic-brands-peak-omnichannel",
		number: "03",
		company: "Nordic Brands Collective",
		industry: "E-Commerce & Retail",
		practice: "Customer Experience",
		title: "Absorbing a 340% Q4 volume surge with zero SLA breaches.",
		summary:
			"Combined a year-round 12-agent core brand pod with 30 pre-certified seasonal flex specialists to protect VIP retention during peak drops.",
		headlineStat: "340%",
		headlineLabel: "Peak Surge Absorbed",
		deploymentTime: "10 Days Ramp",
		podSize: "12 Core + 30 Elastic FTE",
		challenge:
			"During Black Friday and winter seasonal releases, Nordic Brands faced 4x ticket volume surges across 6 European storefronts, creating 48-hour email queues and rising refund cancellations.",
		solutionArchitecture:
			"Using Aura's Hybrid Co-Managed model, a 12-person dedicated core pod maintains brand playbooks and VIP retention year-round, while an Aura Academy cross-trained reserve cohort scales in on 10 days' notice whenever forecast thresholds trigger.",
		beforeAfterMetrics: [
			{ metric: "Peak Live Chat Wait Time", before: "14 mins", after: "38 secs", delta: "95% faster" },
			{ metric: "SLA Breaches in Q4 Peak", before: "312 breaches", after: "0 breaches", delta: "-100%" },
			{ metric: "Return-to-Exchange Save Rate", before: "11%", after: "34%", delta: "+23 pts" },
			{ metric: "Seasonal CSAT Score", before: "84.5%", after: "98.4%", delta: "+13.9 pts" },
		],
		quote:
			"Handling peak holiday surges used to be our biggest vulnerability. With Aura's elastic omnichannel care pods, we absorbed a 340% volume surge without a single SLA breach.",
		author: "Sarah Jenkins",
		role: "Head of Global Care, Nordic Brands Collective",
	},
	{
		id: "cs-04",
		slug: "telehealth-hipaa-patient-care",
		number: "04",
		company: "TeleHealth Direct",
		industry: "Healthcare & MedTech",
		practice: "Customer Experience",
		title: "Sustaining 99.4% HIPAA QA compliance across 80,000+ monthly patient inquiries.",
		summary:
			"Streamlined patient intake, prior authorization tracking, and provider scheduling across a dedicated bilingual healthcare care desk.",
		headlineStat: "99.4%",
		headlineLabel: "Audited HIPAA QA Score",
		deploymentTime: "16 Days",
		podSize: "32 FTE Certified Care Coordinators",
		challenge:
			"TeleHealth Direct's rapid clinic network expansion outpaced internal intake coordinators, delaying prior authorizations and raising patient appointment drop-offs.",
		solutionArchitecture:
			"Aura built a HIPAA-governed patient operations pod running double-blind weekly scorecard calibration and restricted endpoint isolation, cutting average intake cycle time by 68% while eliminating privacy compliance defects.",
		beforeAfterMetrics: [
			{ metric: "Calibrated QA Audit Score", before: "92.1%", after: "99.4%", delta: "+7.3 pts" },
			{ metric: "Patient Intake Cycle", before: "38 mins", after: "12 mins", delta: "-68% time" },
			{ metric: "Prior Auth Rework Rate", before: "14.2%", after: "1.4%", delta: "-12.8 pts" },
			{ metric: "Monthly Capacity", before: "28K tickets", after: "80K+ tickets", delta: "2.8x scale" },
		],
		quote:
			"In healthcare operations, compassionate care and strict HIPAA compliance are non-negotiable. Aura's specialists maintain a 99.4% QA score across 80,000+ monthly inquiries.",
		author: "Dr. Julian Becker",
		role: "VP of Patient Experience, TeleHealth Direct",
	},
];

export function getCaseStudyBySlug(slug: string): CaseStudyRecord | undefined {
	return CASE_STUDIES_CATALOG.find((item) => item.slug === slug);
}
