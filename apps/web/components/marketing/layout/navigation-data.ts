import {
	CustomerSupportIcon,
	Target02Icon,
	ComputerSettingsIcon,
	Database01Icon,
	Invoice01Icon,
	Audit02Icon,
	UserGroupIcon,
	PaintBoardIcon,
	BankIcon,
	Hospital01Icon,
	ShoppingBag01Icon,
	CloudIcon,
	AnalyticsUpIcon,
	ShieldCheckIcon,
	Coins01Icon,
	Globe02Icon,
	Building01Icon,
	Briefcase01Icon,
	Home01Icon,
	Mail01Icon,
	News01Icon,
} from "@hugeicons/core-free-icons";

export type HeaderIconType = typeof CustomerSupportIcon;

export interface MegaMenuLink {
	title: string;
	description: string;
	href: string;
	icon: HeaderIconType;
	number?: string;
}

export const HEADER_SERVICES_ITEMS: MegaMenuLink[] = [
	{
		number: "01",
		title: "Customer Experience",
		description: "24/7 omnichannel voice, live chat & email care",
		href: "/services/customer-experience",
		icon: CustomerSupportIcon,
	},
	{
		number: "02",
		title: "Lead Generation",
		description: "Outbound SDR prospecting & pipeline growth",
		href: "/services/lead-generation",
		icon: Target02Icon,
	},
	{
		number: "03",
		title: "Technical Support",
		description: "Tier 1–3 ITIL helpdesk & engineering triage",
		href: "/services/technical-support",
		icon: ComputerSettingsIcon,
	},
	{
		number: "04",
		title: "Back-Office Operations",
		description: "KYC auditing, data & catalog workflows",
		href: "/services/back-office-operations",
		icon: Database01Icon,
	},
	{
		number: "05",
		title: "Finance & Specialized Ops",
		description: "Reconciliation, claims & dispute arbitration",
		href: "/services/finance-operations",
		icon: Invoice01Icon,
	},
	{
		number: "06",
		title: "HR & Business Support",
		description: "Talent screening, onboarding & payroll ops",
		href: "/services/hr-business-support",
		icon: UserGroupIcon,
	},
	{
		number: "07",
		title: "Digital & Creative Services",
		description: "UI/UX design systems & brand production",
		href: "/services/digital-creative",
		icon: PaintBoardIcon,
	},
	{
		number: "08",
		title: "UK Accountancy",
		description: "MTD VAT, CT600, PAYE/RTI & FRS 102/105 accounts",
		href: "/services/uk-accountancy",
		icon: Audit02Icon,
	},
];

export const HEADER_ENGAGEMENT_MODELS = [
	{
		title: "Dedicated Teams",
		detail: "100% exclusive full-time specialists",
		href: "/#engagement-models",
	},
	{
		title: "Shared Operations",
		detail: "24/7 after-hours & seasonal surge care",
		href: "/#engagement-models",
	},
	{
		title: "Project-Based",
		detail: "Fixed-scope back-office & data sprints",
		href: "/#engagement-models",
	},
];

export const HEADER_INDUSTRIES_ITEMS: MegaMenuLink[] = [
	{
		title: "Fintech & Banking",
		description: "KYC/KYB checks, billing disputes & fraud triage",
		href: "/industries/fintech",
		icon: BankIcon,
	},
	{
		title: "Healthcare & MedTech",
		description: "HIPAA-aligned patient care & claims support",
		href: "/industries/healthcare",
		icon: Hospital01Icon,
	},
	{
		title: "E-Commerce & Logistics",
		description: "Peak holiday coverage & shipment coordination",
		href: "/industries/ecommerce",
		icon: ShoppingBag01Icon,
	},
	{
		title: "SaaS & Cloud Platforms",
		description: "Tier 1–2 technical support & onboarding desks",
		href: "/industries/saas",
		icon: CloudIcon,
	},
];

export const HEADER_SOLUTIONS_EXTRA: MegaMenuLink[] = [
	{
		title: "Case Studies",
		description: "Real resolution speed, CSAT & cost outcomes",
		href: "/case-studies",
		icon: AnalyticsUpIcon,
	},
	{
		title: "Trust & Security Center",
		description: "Data privacy controls & procurement checklist",
		href: "/security",
		icon: ShieldCheckIcon,
	},
	{
		title: "Cost & UK Margin Modeler",
		description: "6-currency ROI & UK accountancy calculator",
		href: "/services#roi-estimator",
		icon: Coins01Icon,
	},
	{
		title: "Erlang-C Capacity Planner",
		description: "Estimate exact shift staffing from daily volume",
		href: "/capacity-planner",
		icon: Audit02Icon,
	},
	{
		title: "Operations & Continuity",
		description: "Shift reliability & continuity standards",
		href: "/status",
		icon: Globe02Icon,
	},
];

export const HEADER_ABOUT_ITEMS: MegaMenuLink[] = [
	{
		title: "About Aura",
		description: "Mission, quality standards & company story",
		href: "/about",
		icon: Building01Icon,
	},
	{
		title: "Operations Leadership",
		description: "Meet the leads running our delivery teams",
		href: "/#team",
		icon: UserGroupIcon,
	},
	{
		title: "Careers at Aura",
		description: "Open specialist, accountancy & QA roles",
		href: "/careers",
		icon: Briefcase01Icon,
	},
];

export const MOBILE_DIRECT_LINKS = [
	{ label: "Home", href: "/", icon: Home01Icon },
	{ label: "Insights & Blog", href: "/blog", icon: News01Icon },
	{ label: "Contact Operations", href: "/contact", icon: Mail01Icon },
];
