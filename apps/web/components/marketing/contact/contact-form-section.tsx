"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
	Call02Icon,
	Mail01Icon,
	Clock01Icon,
	Location01Icon,
	CheckmarkCircle02Icon,
	ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { Label } from "@workspace/ui/components/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@workspace/ui/components/select";
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { cn } from "@workspace/ui/lib/utils";
import type { ContactFormPayload, ContactPagePayload, DynamicContactEntry } from "@workspace/db";
import { BPO_SERVICES_CATALOG, type BpoService } from "@/components/marketing/services/services-data";

type InquiryIntent = "proposal" | "careers" | "general";

const DEFAULT_INTENT_TABS: { value: InquiryIntent; label: string }[] = [
	{ value: "proposal", label: "Client Scoping & Proposal" },
	{ value: "careers", label: "Careers & Talent" },
	{ value: "general", label: "General & Media" },
];

const SEAT_TIERS = [
	"3–5 FTE",
	"6–15 FTE",
	"16–50 FTE",
	"50+ Enterprise",
];

const COVERAGE_MODES = [
	"Business Hours (8/5)",
	"Extended (16/5)",
	"24/7 Follow-the-Sun",
];

const CAREER_HUBS = [
	"Remote",
	"UK & EMEA",
	"Americas",
	"APAC & Gulf",
];

const CAREER_ROLES = [
	"Customer Experience Specialist",
	"Technical Support Engineer",
	"Outbound SDR Associate",
	"QA & Training Coach",
	"Operations Team Lead",
];

const NEXT_STEPS = [
	{
		step: "01",
		title: "Direct Lead Review",
		detail: "Your scoping brief routes straight to a senior operations lead — never a generic automated queue.",
	},
	{
		step: "02",
		title: "30-Minute Scope Call",
		detail: "We hold a focused 30-minute walkthrough of your volumes, tools, shift hours, and quality goals.",
	},
	{
		step: "03",
		title: "Tailored Team Proposal",
		detail: "You receive a clear staffing plan, weekly QA cadence, launch timeline, and transparent monthly pricing.",
	},
];

const MODEL_LABELS: Record<string, string> = {
	dedicated: "Dedicated Teams",
	shared: "Shared Operations",
	project: "Project-Based",
};

const INDUSTRY_LABELS: Record<string, string> = {
	fintech: "Fintech & Banking",
	healthcare: "Healthcare & MedTech",
	ecommerce: "E-Commerce & Retail",
	saas: "SaaS & Cloud Platforms",
	logistics: "Logistics & Supply Chain",
	travel: "Travel & Hospitality",
};

const GENERAL_TOPICS = [
	"Executive Briefing",
	"Compliance & Security Packet",
	"Privacy, Terms & Cookies",
	"Press & Media",
	"Strategic Partnership",
];

/** Maps `?intent=` (including marketing aliases like roi / security) to a form tab. */
function resolveIntent(intentParam: string | null): InquiryIntent {
	if (intentParam === "careers") return "careers";
	if (intentParam === "general" || intentParam === "security") return "general";
	return "proposal";
}

/** Maps `?intent=security` and `?topic=` to the General tab topic dropdown. */
function resolveTopic(intentParam: string | null, topicParam: string | null): string {
	if (intentParam === "security") return "Compliance & Security Packet";
	if (topicParam === "privacy" || topicParam === "terms" || topicParam === "cookies") {
		return "Privacy, Terms & Cookies";
	}
	return "Executive Briefing";
}

/** Builds a starting brief from `?model=`, `?industry=`, and `?intent=roi`. */
function resolveInitialNotes(
	intentParam: string | null,
	modelParam: string | null,
	industryParam: string | null,
	estimateParam: string | null
): string {
	const lines: string[] = [];
	if (estimateParam) {
		lines.push(`Estimator configuration: ${estimateParam}.`);
	} else if (intentParam === "roi") {
		lines.push("Requesting a cost-savings and staffing estimate.");
	}
	const model = modelParam ? MODEL_LABELS[modelParam] : undefined;
	if (model) lines.push(`Engagement model of interest: ${model}.`);
	const industry = industryParam ? INDUSTRY_LABELS[industryParam] : undefined;
	if (industry) lines.push(`Industry: ${industry}.`);
	return lines.join(" ");
}

export function ContactFormSection({
	formConfig,
	pageConfig,
	contacts,
	services = BPO_SERVICES_CATALOG,
}: {
	formConfig?: ContactFormPayload;
	pageConfig?: ContactPagePayload;
	contacts?: DynamicContactEntry[];
	services?: BpoService[];
}) {
	const searchParams = useSearchParams();
	const serviceParam = searchParams.get("service");
	const intentParam = searchParams.get("intent");
	const emailParam = searchParams.get("email");
	const modelParam = searchParams.get("model");
	const industryParam = searchParams.get("industry");
	const topicParam = searchParams.get("topic");
	const seatsParam = searchParams.get("seats");
	const coverageParam = searchParams.get("coverage");
	const estimateParam = searchParams.get("estimate");

	const seatTiers = formConfig?.seatTiers?.length ? formConfig.seatTiers : SEAT_TIERS;
	const coverageModes = formConfig?.coverageModes?.length
		? formConfig.coverageModes
		: COVERAGE_MODES;
	const careerHubs = formConfig?.careerHubs?.length ? formConfig.careerHubs : CAREER_HUBS;
	const careerRoles = formConfig?.careerRoles?.length ? formConfig.careerRoles : CAREER_ROLES;
	const generalTopics = formConfig?.generalTopics?.length
		? formConfig.generalTopics
		: GENERAL_TOPICS;
	const intentTabs: { value: InquiryIntent; label: string }[] = [
		{ value: "proposal", label: formConfig?.proposalTabLabel || DEFAULT_INTENT_TABS[0]!.label },
		{ value: "careers", label: formConfig?.careersTabLabel || DEFAULT_INTENT_TABS[1]!.label },
		{ value: "general", label: formConfig?.generalTabLabel || DEFAULT_INTENT_TABS[2]!.label },
	];
	const nextSteps = pageConfig?.nextSteps?.length ? pageConfig.nextSteps : NEXT_STEPS;

	const [intent, setIntent] = React.useState<InquiryIntent>(() =>
		resolveIntent(intentParam)
	);

	const [selectedService, setSelectedService] = React.useState<string>(() => {
		const found = services.find((s) => s.id === serviceParam);
		return found ? found.id : services[0]?.id || "customer-experience";
	});
	const [seatTier, setSeatTier] = React.useState<string>(() =>
		seatsParam && seatTiers.includes(seatsParam) ? seatsParam : seatTiers[1] || "6–15 FTE"
	);
	const [coverageMode, setCoverageMode] = React.useState<string>(() =>
		coverageParam && coverageModes.includes(coverageParam)
			? coverageParam
			: coverageModes[coverageModes.length - 1] || "24/7 Follow-the-Sun"
	);
	const [careerHub, setCareerHub] = React.useState<string>(() => careerHubs[0] || "Remote");
	const [careerRole, setCareerRole] = React.useState<string>(() => careerRoles[0] || "Customer Experience Specialist");

	const [fullName, setFullName] = React.useState("");
	const [email, setEmail] = React.useState(() => emailParam ?? "");
	const [organization, setOrganization] = React.useState("");
	const [portfolioUrl, setPortfolioUrl] = React.useState("");
	const [topic, setTopic] = React.useState(() => resolveTopic(intentParam, topicParam));
	const [notes, setNotes] = React.useState(() =>
		resolveInitialNotes(intentParam, modelParam, industryParam, estimateParam)
	);
	const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const [receiptRef, setReceiptRef] = React.useState<string | null>(null);

	// Sync state cleanly if user navigates between ?service= or ?intent= links
	React.useEffect(() => {
		if (intentParam === "careers" || intentParam === "general" || intentParam === "security") {
			setIntent(resolveIntent(intentParam));
			setTopic(resolveTopic(intentParam, topicParam));
		} else if (serviceParam) {
			setIntent("proposal");
			const match = services.find((s) => s.id === serviceParam);
			if (match) setSelectedService(match.id);
		}
		if (topicParam) setTopic(resolveTopic(intentParam, topicParam));
	}, [serviceParam, intentParam, topicParam, services]);

	const activeServiceObj = services.find((s) => s.id === selectedService);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setErrorMessage(null);

		if (!fullName.trim()) {
			setErrorMessage("Please enter your full name.");
			return;
		}
		if (!email.trim() || !email.includes("@")) {
			setErrorMessage("Please enter a valid work email address.");
			return;
		}
		if (intent === "proposal" && !organization.trim()) {
			setErrorMessage("Please provide your company or organization name.");
			return;
		}
		if (!notes.trim()) {
			setErrorMessage("Please share a brief summary so we can route your request accurately.");
			return;
		}

		setIsSubmitting(true);
		try {
			const res = await fetch("/api/leads", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					intent,
					fullName: fullName.trim(),
					workEmail: email.trim(),
					company:
						intent === "careers"
							? `${careerHub} Track`
							: organization.trim() || "General Inquiry",
					roleTitle: intent === "careers" ? careerRole : topic,
					serviceInterest:
						intent === "proposal"
							? activeServiceObj?.title || "Customer Experience"
							: intent === "careers"
								? careerRole
								: topic,
					engagementModel: modelParam ? (MODEL_LABELS[modelParam] ?? modelParam) : "",
					estimatedSeats: intent === "proposal" ? seatTier : "",
					coverageWindow: intent === "proposal" ? coverageMode : "",
					timeline: modelParam || "Standard",
					message: portfolioUrl ? `${notes.trim()}\nReference: ${portfolioUrl}` : notes.trim(),
					sourcePage: "/contact",
				}),
			});
			const data = (await res.json()) as {
				ok?: boolean;
				referenceCode?: string;
				error?: string;
			};
			if (!res.ok || !data.referenceCode) {
				setErrorMessage(data.error || "Unable to submit inquiry. Please retry.");
				return;
			}
			setReceiptRef(data.referenceCode);
		} catch {
			setErrorMessage("Network error while submitting your inquiry.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const resetForm = () => {
		setReceiptRef(null);
		setNotes("");
		setErrorMessage(null);
	};

	return (
		<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-20 sm:pb-24 border-b border-border/60">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-16 items-start">
					{/* ── Left Column: Editorial Lead-In, SLA Process & Direct Channels ── */}
					<div className="lg:col-span-5 flex flex-col">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface dark:text-primary mb-3 block">
							{pageConfig?.eyebrow || "Contact Operations"}
						</span>

						<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
							{pageConfig?.headline || "Speak directly with our solutions directors."}
						</h1>

						<p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 font-normal">
							{pageConfig?.subtext ||
								"Zero generic call loops or automated sales delays. Every operational brief is reviewed directly by a senior delivery lead."}
						</p>

						{/* Direct Channels Ledger (Dynamic from Site Settings or Contact Page fallback) */}
						<div className="rounded-xl border border-border/75 bg-muted/25 divide-y divide-border/60 mb-10">
							{contacts && contacts.length > 0 ? (
								contacts.map((c) => {
									const icon =
										c.kind === "phone"
											? Call02Icon
											: c.kind === "email"
												? Mail01Icon
												: c.kind === "address"
													? Location01Icon
													: Clock01Icon;
									const href =
										c.kind === "phone"
											? `tel:${c.value.replace(/[^\d+]/g, "")}`
											: c.kind === "email"
												? `mailto:${c.value}`
												: null;
									return (
										<div key={c.id} className="p-4 sm:p-5 flex items-start gap-3.5">
											<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background border border-border/70 text-foreground">
												<HugeiconsIcon icon={icon} strokeWidth={2} className="size-4" />
											</div>
											<div>
												<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground block">
													{c.label}
												</span>
												{href ? (
													<a
														href={href}
														className="text-sm font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary transition-colors mt-0.5 block"
													>
														{c.value}
													</a>
												) : (
													<span className="text-sm font-semibold text-foreground mt-0.5 block">
														{c.value}
													</span>
												)}
											</div>
										</div>
									);
								})
							) : (
								<>
									{pageConfig?.phoneDisplay?.trim() && (
										<div className="p-4 sm:p-5 flex items-start gap-3.5">
											<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background border border-border/70 text-foreground">
												<HugeiconsIcon icon={Call02Icon} strokeWidth={2} className="size-4" />
											</div>
											<div>
												<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground block">
													Enterprise Desk
												</span>
												<a
													href={`tel:${pageConfig.phoneDisplay.replace(/[^+\d]/g, "")}`}
													className="text-sm font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary transition-colors mt-0.5 block"
												>
													{pageConfig.phoneDisplay}
												</a>
											</div>
										</div>
									)}

									<div className="p-4 sm:p-5 flex items-start gap-3.5">
										<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background border border-border/70 text-foreground">
											<HugeiconsIcon icon={Mail01Icon} strokeWidth={2} className="size-4" />
										</div>
										<div>
											<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground block">
												Contact Email
											</span>
											<a
												href={`mailto:${pageConfig?.emailDisplay || "contact@auraconnectbpo.com"}`}
												className="text-sm font-semibold text-foreground hover:text-forest-surface dark:hover:text-primary transition-colors mt-0.5 block"
											>
												{pageConfig?.emailDisplay || "contact@auraconnectbpo.com"}
											</a>
										</div>
									</div>

									<div className="p-4 sm:p-5 flex items-start gap-3.5">
										<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background border border-border/70 text-foreground">
											<HugeiconsIcon icon={Location01Icon} strokeWidth={2} className="size-4" />
										</div>
										<div>
											<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground block">
												Office Address
											</span>
											<span className="text-sm font-semibold text-foreground mt-0.5 block">
												First Floor, Plaza No. 80, Block Y, Phase 3, DHA Lahore Cantt
											</span>
										</div>
									</div>

									<div className="p-4 sm:p-5 flex items-start gap-3.5">
										<div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background border border-border/70 text-foreground">
											<HugeiconsIcon icon={Clock01Icon} strokeWidth={2} className="size-4" />
										</div>
										<div>
											<span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground block">
												First-Response SLA
											</span>
											<span className="text-sm font-semibold text-foreground mt-0.5 block">
												{pageConfig?.slaTargetText || "Under 15 minutes during business coverage"}
											</span>
										</div>
									</div>
								</>
							)}
						</div>

						{/* What Happens Next Timeline */}
						<div>
							<span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground block mb-4">
								What Happens After Submission
							</span>
							<div className="space-y-4 border-l border-border/75 pl-4">
								{nextSteps.map((item) => (
									<div key={item.step}>
										<div className="flex items-baseline gap-2.5">
											<span className="font-mono text-xs font-bold text-forest-surface dark:text-primary">
												{item.step}
											</span>
											<h2 className="text-xs sm:text-sm font-medium font-heading tracking-[-0.005em] text-foreground">
												{item.title}
											</h2>
										</div>
										<p className="text-xs text-muted-foreground leading-relaxed mt-1">
											{item.detail}
										</p>
									</div>
								))}
							</div>
						</div>
					</div>

					{/* ── Right Column: Multi-Intent Architectural Form Panel ── */}
					<div className="lg:col-span-7 w-full">
						<div className="rounded-xl border border-border/75 bg-card p-6 sm:p-8 lg:p-10">
							{/* Intent Switcher Tabs (@workspace/ui Tabs line variant) */}
							<Tabs
								value={intent}
								onValueChange={(value) => {
									setIntent(value as InquiryIntent);
									setErrorMessage(null);
									setReceiptRef(null);
								}}
								className="mb-8"
							>
								<TabsList
									variant="line"
									aria-label="Select inquiry type"
									className="w-full justify-start gap-x-6 flex-wrap h-auto rounded-none p-0 pb-0"
								>
									{intentTabs.map((tab) => (
										<TabsTrigger
											key={tab.value}
											value={tab.value}
											className="flex-none pb-3 pt-0 px-0 text-xs sm:text-sm cursor-pointer data-active:font-semibold"
										>
											{tab.label}
										</TabsTrigger>
									))}
								</TabsList>
							</Tabs>

							{/* ── Confirmation State Card ── */}
							{receiptRef ? (
								<div className="py-6 space-y-6">
									<div className="flex items-start gap-4">
										<div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
											<HugeiconsIcon
												icon={CheckmarkCircle02Icon}
												strokeWidth={2}
												className="size-6"
											/>
										</div>
										<div>
											<span className="font-mono text-xs uppercase tracking-wider text-forest-surface dark:text-primary font-bold block mb-1">
												Brief Logged • Ref {receiptRef}
											</span>
											<h2 className="text-xl font-medium font-heading tracking-normal text-foreground">
												{formConfig?.thankYouTitle || `Thank you, ${fullName}.`}
											</h2>
											<p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
												{formConfig?.thankYouMessage ||
													`Your submission has been routed to our solutions desk. Expect a direct response at ${email}.`}{" "}
												Confirmation sent to <span className="text-foreground font-medium">{email}</span>.
											</p>
										</div>
									</div>

									<div className="rounded-lg border border-border/70 bg-muted/30 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
										<div>
											<span className="font-mono uppercase text-muted-foreground block mb-1">
												Routing Track
											</span>
											<span className="font-semibold text-foreground">
												{intentTabs.find((t) => t.value === intent)?.label}
											</span>
										</div>
										{intent === "proposal" && (
											<>
												<div>
													<span className="font-mono uppercase text-muted-foreground block mb-1">
														Selected Practice
													</span>
													<span className="font-semibold text-foreground">
														{activeServiceObj?.title}
													</span>
												</div>
												<div>
													<span className="font-mono uppercase text-muted-foreground block mb-1">
														Capacity &amp; Shift
													</span>
													<span className="font-semibold text-foreground">
														{seatTier} • {coverageMode}
													</span>
												</div>
											</>
										)}
										{intent === "careers" && (
											<div>
												<span className="font-mono uppercase text-muted-foreground block mb-1">
													Target Role &amp; Region
												</span>
												<span className="font-semibold text-foreground">
													{careerRole} ({careerHub})
												</span>
											</div>
										)}
										<div>
											<span className="font-mono uppercase text-muted-foreground block mb-1">
												SLA Window
											</span>
											<span className="font-semibold text-foreground">
												Within 15 minutes
											</span>
										</div>
									</div>

									<button
										type="button"
										onClick={resetForm}
										className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
									>
										Submit another inquiry
									</button>
								</div>
							) : (
								/* ── Active Multi-Intent Form ── */
								<form onSubmit={handleSubmit} noValidate className="space-y-6">
									{/* Common Identity Fields */}
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
										<div className="space-y-2">
											<Label htmlFor="contact-name">
												Full Name <span className="text-destructive">*</span>
											</Label>
											<Input
												id="contact-name"
												type="text"
												placeholder="Jordan Ellis"
												value={fullName}
												onChange={(e) => setFullName(e.target.value)}
												className="h-11 px-3.5 border-border/80 bg-background"
												required
											/>
										</div>

										<div className="space-y-2">
											<Label htmlFor="contact-email">
												Work Email <span className="text-destructive">*</span>
											</Label>
											<Input
												id="contact-email"
												type="email"
												placeholder="jordan@company.com"
												value={email}
												onChange={(e) => setEmail(e.target.value)}
												className="h-11 px-3.5 border-border/80 bg-background"
												required
											/>
										</div>
									</div>

									{/* Intent 1: Proposal / Pod Scoping Fields */}
									{intent === "proposal" && (
										<>
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
												<div className="space-y-2">
													<Label htmlFor="contact-company">
														Company Name <span className="text-destructive">*</span>
													</Label>
													<Input
														id="contact-company"
														type="text"
														placeholder="Northwind Retail"
														value={organization}
														onChange={(e) => setOrganization(e.target.value)}
														className="h-11 px-3.5 border-border/80 bg-background"
														required
													/>
												</div>

												<div className="space-y-2">
													<Label htmlFor="contact-practice">
														Primary Practice
													</Label>
													<Select
														value={selectedService}
														onValueChange={(value) => {
															if (value !== null) setSelectedService(value);
														}}
													>
														<SelectTrigger
															id="contact-practice"
															className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
														>
															<SelectValue>
																{activeServiceObj
																	? `${activeServiceObj.number} — ${activeServiceObj.title}`
																	: "Select practice"}
															</SelectValue>
														</SelectTrigger>
														<SelectContent alignItemWithTrigger={false}>
															{services.map((service) => (
																<SelectItem key={service.id} value={service.id}>
																	{service.number} — {service.title}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</div>

											{/* Capacity Tier Selector */}
											<div className="space-y-2.5">
												<Label>Estimated Seat Capacity</Label>
												<div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
													{seatTiers.map((tier) => (
														<button
															key={tier}
															type="button"
															onClick={() => setSeatTier(tier)}
															className={cn(
																"rounded-lg border px-3 py-2.5 text-xs font-semibold font-mono transition-colors cursor-pointer",
																seatTier === tier
																	? "border-forest bg-forest text-white dark:border-primary dark:bg-primary dark:text-primary-foreground"
																	: "border-border/75 bg-background text-muted-foreground hover:text-foreground hover:border-foreground/30"
															)}
														>
															{tier}
														</button>
													))}
												</div>
											</div>

											{/* Shift Coverage Selector */}
											<div className="space-y-2.5">
												<Label>Target Coverage Window</Label>
												<div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
													{coverageModes.map((mode) => (
														<button
															key={mode}
															type="button"
															onClick={() => setCoverageMode(mode)}
															className={cn(
																"rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer",
																coverageMode === mode
																	? "border-forest bg-forest text-white dark:border-primary dark:bg-primary dark:text-primary-foreground"
																	: "border-border/75 bg-background text-muted-foreground hover:text-foreground hover:border-foreground/30"
															)}
														>
															{mode}
														</button>
													))}
												</div>
											</div>
										</>
									)}

									{/* Intent 2: Careers & Talent Fields */}
									{intent === "careers" && (
										<>
											<div className="rounded-lg border border-border/75 bg-muted/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
												<span className="text-muted-foreground">
													Looking to apply directly with your CV for an active opening?
												</span>
												<Link
													href="/careers#open-positions"
													className="inline-flex items-center gap-1 font-semibold text-forest-surface hover:underline shrink-0"
												>
													<span>View Live Job Board</span>
													<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-3.5" />
												</Link>
											</div>
											<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
												<div className="space-y-2">
													<Label htmlFor="career-role">Target Role</Label>
													<Select
														value={careerRole}
														onValueChange={(value) => {
															if (value !== null) setCareerRole(value);
														}}
													>
														<SelectTrigger
															id="career-role"
															className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
														>
															<SelectValue>{careerRole}</SelectValue>
														</SelectTrigger>
														<SelectContent alignItemWithTrigger={false}>
															{careerRoles.map((role) => (
																<SelectItem key={role} value={role}>
																	{role}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>

												<div className="space-y-2">
													<Label htmlFor="career-hub">Preferred Region / Shift</Label>
													<Select
														value={careerHub}
														onValueChange={(value) => {
															if (value !== null) setCareerHub(value);
														}}
													>
														<SelectTrigger
															id="career-hub"
															className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
														>
															<SelectValue>{careerHub}</SelectValue>
														</SelectTrigger>
														<SelectContent alignItemWithTrigger={false}>
															{careerHubs.map((hub) => (
																<SelectItem key={hub} value={hub}>
																	{hub}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="career-portfolio">
													LinkedIn Profile or Resume Link
												</Label>
												<Input
													id="career-portfolio"
													type="url"
													placeholder="https://linkedin.com/in/your-profile"
													value={portfolioUrl}
													onChange={(e) => setPortfolioUrl(e.target.value)}
													className="h-11 px-3.5 border-border/80 bg-background"
												/>
											</div>
										</>
									)}

									{/* Intent 3: General & Media Fields */}
									{intent === "general" && (
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
											<div className="space-y-2">
												<Label htmlFor="general-org">Organization</Label>
												<Input
													id="general-org"
													type="text"
													placeholder="Organization or publication"
													value={organization}
													onChange={(e) => setOrganization(e.target.value)}
													className="h-11 px-3.5 border-border/80 bg-background"
												/>
											</div>

											<div className="space-y-2">
												<Label htmlFor="general-topic">Inquiry Topic</Label>
												<Select
													value={topic}
													onValueChange={(value) => {
														if (value !== null) setTopic(value);
													}}
												>
													<SelectTrigger
														id="general-topic"
														className="h-11 w-full border-border/80 bg-background px-3.5 text-sm"
													>
														<SelectValue>{topic}</SelectValue>
													</SelectTrigger>
													<SelectContent alignItemWithTrigger={false}>
														{generalTopics.map((option) => (
															<SelectItem key={option} value={option}>
																{option}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
										</div>
									)}

									{/* Message / Scope Notes */}
									<div className="space-y-2">
										<Label htmlFor="contact-notes">
											{intent === "proposal"
												? "Operational Scope & Target Go-Live Window"
												: intent === "careers"
													? "Experience Summary & Language Fluency"
													: "Message"}{" "}
											<span className="text-destructive">*</span>
										</Label>
										<Textarea
											id="contact-notes"
											rows={4}
											placeholder={
												intent === "proposal"
													? "Share monthly ticket volumes, target languages, or SLA objectives..."
													: intent === "careers"
														? "Highlight your years in BPO, technical support, QA auditing, or leadership..."
														: "How can our team assist you?"
											}
											value={notes}
											onChange={(e) => setNotes(e.target.value)}
											className="min-h-[116px] p-3.5 border-border/80 bg-background"
											required
										/>
									</div>

									{errorMessage && (
										<div
											role="alert"
											className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs font-medium text-destructive"
										>
											{errorMessage}
										</div>
									)}

									<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
										<p className="text-xs text-muted-foreground font-mono">
											NDA protection available on request before sharing ticket logs.
										</p>
										<button
											type="submit"
											disabled={isSubmitting}
											className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px disabled:opacity-60 cursor-pointer shrink-0"
										>
											<span>
												{isSubmitting
													? "Routing brief..."
													: intent === "proposal"
														? "Request Custom Proposal"
														: intent === "careers"
															? "Submit Candidate Profile"
															: "Send Message"}
											</span>
											<HugeiconsIcon
												icon={ArrowRight01Icon}
												strokeWidth={2}
												className="size-4"
											/>
										</button>
									</div>
								</form>
							)}
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}

export default ContactFormSection;
