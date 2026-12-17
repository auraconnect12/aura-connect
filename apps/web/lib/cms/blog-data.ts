import type { BlogPostRecord } from "./types";

export const BLOG_POSTS_CATALOG: BlogPostRecord[] = [
	{
		id: "post-01",
		slug: "why-dedicated-pods-outperform-shared-call-queues",
		title: "Why dedicated BPO pods outperform shared queues by 26 points in FCR.",
		category: "CX Strategy",
		status: "published",
		featured: true,
		excerpt:
			"Anonymous multi-client ticket floors optimize for occupancy at the expense of brand memory. Here is how dedicated 5-to-50 seat pods fix attrition and resolution quality.",
		coverImage:
			"https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
		readTimeMinutes: 6,
		authorName: "Daniel Whitmore",
		authorRole: "Chief Operating Officer",
		publishedAt: "2026-12-08",
		keyTakeaways: [
			"Shared multi-tenant floors split agent attention across 4–6 unrelated SOPs, capping first-contact resolution around 70%.",
			"Dedicated pods retain product nuance, macro discipline, and direct Slack/CRM context with client engineering leads.",
			"Zero-sharing pods reduce first-year specialist attrition by over half because teams belong to one clear mission.",
		],
		sections: [
			{
				heading: "The Hidden Attrition Tax of Shared Floors",
				paragraphs: [
					"Traditional high-volume outsourcing centers treat agents as interchangeable seats routed across whichever brand queue happens to spike at the top of the hour. On a utilization spreadsheet, occupancy looks tidy. In reality, customers speak to someone switching mental context between three different companies every ten minutes.",
					"That context-switching produces hesitant answers, unnecessary escalations back to onshore teams, and exhausted specialists who burn out within months—forcing clients to retrain replacements endlessly.",
				],
			},
			{
				heading: "Structuring Accountability Around Named Pods",
				paragraphs: [
					"At Aura, every client engagement above three FTEs launches as a named operational pod led by a dedicated Pod Lead and supported by an assigned QA Calibration Coach. Agents work exclusively on your product workflows, attend your product release briefings, and escalate edge cases inside shared channels.",
					"Within 30 days of migrating from shared queues to dedicated pods, our fintech and SaaS partners consistently record a 20-to-26-point jump in first-contact resolution and cut internal escalation noise by more than half.",
				],
			},
		],
	},
	{
		id: "post-02",
		slug: "double-blind-qa-calibration-at-enterprise-scale",
		title: "Designing double-blind QA calibration so quality never drifts past 50 seats.",
		category: "Workforce & QA",
		status: "published",
		featured: false,
		excerpt:
			"Spot-checking five random tickets a month catches problems weeks too late. How calibrated weekly scorecards keep 99%+ compliance steady across shifts.",
		coverImage:
			"https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
		readTimeMinutes: 5,
		authorName: "Amara Okafor",
		authorRole: "VP of Workforce & QA",
		publishedAt: "2026-12-05",
		keyTakeaways: [
			"Scorecard inflation happens fast when shift supervisors grade their own agents without external calibration.",
			"Weekly joint calibration sessions between Aura QA Coaches and client directors eliminate rubric ambiguity.",
			"Sandbox pre-certification below 99% prevents untested specialists from entering live customer queues.",
		],
		sections: [
			{
				heading: "Why Self-Reported BPO Scores Cannot Be Trusted Alone",
				paragraphs: [
					"Many vendors celebrate 98% internal QA scores while client CSAT quietly slides downward. The disconnect usually traces back to internal rubric drift: coaches soften deductions on policy wording or skip tricky edge-case interactions.",
				],
			},
			{
				heading: "The Three-Part Calibration Loop",
				paragraphs: [
					"Every Tuesday, Aura QA Coaches and client operations leads independently grade the same 10 anonymized interactions across chat, voice, and back-office dossiers. Disagreements above 3% trigger an immediate rubric clarification and targeted macro update across the entire pod.",
				],
			},
		],
	},
	{
		id: "post-03",
		slug: "true-economics-of-follow-the-sun-bpo-pods",
		title: "The true economics of follow-the-sun pods vs. overnight onshore differentials.",
		category: "BPO Economics",
		status: "published",
		featured: false,
		excerpt:
			"A transparent breakdown of salary, management, QA overhead, and idle-hour waste when comparing domestic graveyard teams against multi-hub BPO.",
		coverImage:
			"https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
		readTimeMinutes: 7,
		authorName: "Imran Siddiqui",
		authorRole: "Head of SLA & Governance",
		publishedAt: "2026-12-02",
		keyTakeaways: [
			"Overnight onshore shifts carry 20–30% differential premiums plus higher turnover and supervision gaps.",
			"Follow-the-sun handovers across APAC, EMEA, and Americas shifts place alert daytime specialists on every customer hour.",
			"Well-structured BPO reduces fully loaded cost per resolution by 38–42% without sacrificing seniority.",
		],
		sections: [
			{
				heading: "Counting Fully Loaded Resolution Cost",
				paragraphs: [
					"Comparing hourly base wages misses nearly 35% of real support overhead: payroll taxes, recruiting churn, weekend overtime premiums, and engineering distractions caused by slow overnight triage.",
					"When teams align shifts across natural regional daylight zones in APAC, EMEA, and North America, specialists operate at peak cognitive clarity while delivering roughly 40% lower fully loaded unit economics.",
				],
			},
		],
	},
	{
		id: "post-04",
		slug: "clean-desk-hipaa-pci-governance-blueprint",
		title: "Building zero-trust clean-desk hubs for HIPAA and PCI-DSS workloads.",
		category: "Compliance",
		status: "published",
		featured: false,
		excerpt:
			"Enterprise procurement slows down when outsourced endpoints remain murky. Inside our audited facility access, VDI isolation, and PII masking controls.",
		coverImage:
			"https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1200&q=80",
		readTimeMinutes: 5,
		authorName: "Imran Siddiqui",
		authorRole: "Head of SLA & Governance",
		publishedAt: "2026-11-28",
		keyTakeaways: [
			"Zero local storage, biometric badge airlocks, and paperless clean-desk enforcement protect regulated PII.",
			"SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 readiness accelerates enterprise security sign-off.",
		],
		sections: [
			{
				heading: "Physical and Logical Boundaries Together",
				paragraphs: [
					"Software VPNs alone do not satisfy banking or healthcare procurement committees. Regulated pods at Aura operate inside badge-restricted clean-desk wings paired with locked virtual desktops where USB ports, screenshots, and local clipboard exports are disabled by policy.",
				],
			},
		],
	},
	{
		id: "post-05",
		slug: "14-day-bpo-onboarding-playbook",
		title: "Inside our 14-day pod onboarding sprint from audit to live SLAs.",
		category: "CX Strategy",
		status: "published",
		featured: false,
		excerpt:
			"Traditional 90-day outsourcing rollouts burn executive patience. How structured SOP mapping, Academy sandboxes, and shadow queues launch pods in two weeks.",
		coverImage:
			"https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
		readTimeMinutes: 6,
		authorName: "Nadia Laurent",
		authorRole: "Director of Global Delivery",
		publishedAt: "2026-11-22",
		keyTakeaways: [
			"Days 1–3 audit historical ticket volume curves and codify escalation macros.",
			"Days 4–10 run live Aura Academy cohort immersion paired with mock customer drills.",
			"Days 11–14 complete sandbox certification at 99% QA before opening production routing.",
		],
		sections: [
			{
				heading: "Compressing Ramp Time Without Skipping Rigor",
				paragraphs: [
					"Fast onboarding only works when preparation happens in parallel. While trainers convert your existing docs into structured decision trees during Week 1, candidates vetted specifically for domain fluency complete communication and tooling readiness checks.",
				],
			},
		],
	},
	{
		id: "post-06",
		slug: "elastic-surge-planning-for-seasonal-ecommerce",
		title: "Peak surge math: balancing core dedicated pods with elastic reserve cohorts.",
		category: "BPO Economics",
		status: "published",
		featured: false,
		excerpt:
			"Over-hiring full-time staff for November peaks bleeds margin in February. How hybrid capacity tiers protect Q4 CSAT and Q1 efficiency.",
		coverImage:
			"https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&q=80",
		readTimeMinutes: 4,
		authorName: "Daniel Whitmore",
		authorRole: "Chief Operating Officer",
		publishedAt: "2026-11-16",
		keyTakeaways: [
			"Keep 60–70% baseline volume in dedicated pods to preserve deep product memory.",
			"Layer cross-trained reserve cohorts 14 days ahead of product launches or holiday promos.",
		],
		sections: [
			{
				heading: "The Core + Flex Ratio",
				paragraphs: [
					"The cleanest defense against seasonal volatility is separating predictable baseline volume from short-term promotional spikes. Your dedicated core team anchors quality and trains the incoming surge wave cleanly.",
				],
			},
		],
	},
];

export const BLOG_CATEGORIES = [
	"All",
	"CX Strategy",
	"Workforce & QA",
	"Compliance",
	"BPO Economics",
] as const;

export function getPublishedBlogPosts(): BlogPostRecord[] {
	return BLOG_POSTS_CATALOG.filter((p) => p.status === "published");
}

export function getBlogPostBySlug(slug: string): BlogPostRecord | undefined {
	return BLOG_POSTS_CATALOG.find(
		(p) => p.slug === slug && p.status === "published"
	);
}
