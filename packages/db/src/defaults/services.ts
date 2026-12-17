import type {
  ServiceWorkflowJson,
  ServicePodRoleJson,
  ServiceImpactMetricJson,
  ServiceFaqJson,
} from "../schema";

export type ServiceCategory =
  | "front-office"
  | "technical-data"
  | "corporate-creative"
  | (string & {});

export interface BpoServiceRecord {
  id: string;
  number: string;
  category: ServiceCategory;
  categoryLabel: string;
  title: string;
  tag: string;
  description: string;
  image: string;
  link: string;
  contactHref: string;
  metricLabel: string;
  metricValue: string;
  slaSummary: string;
  deliverables: string[];
  detailHeadline: string;
  longDescription: string;
  deploymentWindow: string;
  coverageWindow: string;
  workflows: ServiceWorkflowJson[];
  podRoles: ServicePodRoleJson[];
  impactMetrics: ServiceImpactMetricJson[];
  faqs: ServiceFaqJson[];
  sortOrder?: number;
  published?: boolean;
}

export const DEFAULT_SERVICES: BpoServiceRecord[] = [
  {
    id: "customer-experience",
    number: "01",
    category: "front-office",
    categoryLabel: "Front-Office & Growth",
    title: "Customer Experience",
    tag: "24/7 Omnichannel Care • Voice, Chat & Email",
    description:
      "Dedicated multilingual care teams delivering warm, accurate support and consistent 98.4% CSAT across voice, chat, email, and social.",
    image:
      "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=1000&q=80",
    link: "/services/customer-experience",
    contactHref: "/contact?service=customer-experience",
    metricLabel: "Target CSAT",
    metricValue: "98.4%",
    slaSummary: "< 30s response",
    deliverables: [
      "Inbound Voice & VIP Concierge",
      "Real-Time Live Chat & Messaging",
      "Email & Helpdesk Ticket Resolution",
      "Social Media Care & Reputation Monitoring",
      "Multilingual Support (12+ Languages)",
      "Seasonal Peak Surge Staffing",
    ],
    detailHeadline:
      "Human, responsive omnichannel customer support built for lasting loyalty.",
    longDescription:
      "Every customer conversation shapes retention and lifetime value. Aura builds dedicated, full-time customer care teams trained exclusively on your product, policies, and tone of voice—resolving complex inquiries across phone, live chat, email, and social channels on the first touch without robotic scripts.",
    deploymentWindow: "14 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "Inbound Voice & VIP Customer Care",
        description:
          "Trained voice specialists handle billing questions, account updates, order inquiries, and sensitive escalations with genuine empathy and minimal hold times. Dedicated VIP queues route high-value clients directly to senior specialists who know their account history.",
        slaTarget: "< 25s answer speed",
      },
      {
        number: "02",
        title: "Real-Time Live Chat & In-App Messaging",
        description:
          "Fast, conversational live chat support that guides buyers through checkout questions, subscription changes, and urgent troubleshooting. Agents manage concurrent sessions carefully without copy-pasting robotic replies, keeping CSAT high even during traffic spikes.",
        slaTarget: "< 30s first reply",
      },
      {
        number: "03",
        title: "Email, Helpdesk & Escalation Management",
        description:
          "Clear, policy-accurate written resolutions tagged cleanly by root cause so your product and operations teams see exactly why customers write in. Complex cases include structured summaries before handoff to internal specialists.",
        slaTarget: "< 2h ticket turnaround",
      },
      {
        number: "04",
        title: "Social Care & Peak Seasonal Scaling",
        description:
          "Proactive monitoring and timely responses across public social feeds and DMs protect brand trust around launches and holidays. Pre-trained reserve cohorts ramp up in 10 days to absorb 2x–3x seasonal surges with zero drop in SLA performance.",
        slaTarget: "Zero SLA breaches",
      },
    ],
    podRoles: [
      {
        code: "01 // FRONTLINE",
        role: "Dedicated Customer Care Specialists",
        focus:
          "Full-time, brand-trained agents assigned exclusively to your account across voice, live chat, email, and social channels—never split across competing client queues.",
      },
      {
        code: "02 // QUALITY",
        role: "Assigned QA & Training Coach",
        focus:
          "Audits real calls, chats, and tickets every week against your custom scorecard, runs joint calibration sessions with your managers, and updates agent playbooks as products evolve.",
      },
      {
        code: "03 // LEADERSHIP",
        role: "Operations Team Lead",
        focus:
          "Oversees daily shift adherence, real-time queue balance, shrinkage coverage, and weekly executive SLA reviews—acting as your single accountable point of contact.",
      },
    ],
    impactMetrics: [
      { label: "Customer Satisfaction (CSAT)", baseline: "86% industry avg", withAura: "98.4% target" },
      { label: "First-Contact Resolution (FCR)", baseline: "68% shared floors", withAura: "89.2% verified" },
      { label: "Average Live Response Speed", baseline: "4–12 min waits", withAura: "< 30 sec SLA" },
      { label: "Total Operating Overhead", baseline: "100% in-house cost", withAura: "Up to 42% saved" },
    ],
    faqs: [
      {
        question: "Will our customer care agents also handle other clients on the same shift?",
        answer:
          "No. Under our Dedicated Teams model, every agent works 100% exclusively on your brand, your products, and your tone of voice. If you only need after-hours or overflow coverage, our Shared Operations model is also available separately.",
      },
      {
        question: "Which languages can you support across 24/7 shifts?",
        answer:
          "We staff native and fluent specialists across English, Spanish, French, German, Arabic, Portuguese, Dutch, and major APAC languages aligned to your customer timezones.",
      },
      {
        question: "Do we need to switch our helpdesk or phone software to work with Aura?",
        answer:
          "Not at all. Our teams log directly into your existing helpdesk, CRM, and voice platform using secure role-based access, so all customer history and reporting stays inside your own systems.",
      },
      {
        question: "How do you prevent agent burnout and high turnover?",
        answer:
          "We run an agent-first culture with competitive pay, paid onboarding, clear career ladders into QA and Team Lead roles, and manageable shift workloads—cutting frontline turnover to less than half the BPO industry average.",
      },
      {
        question: "How fast can we scale up for Black Friday, launches, or sudden spikes?",
        answer:
          "Existing clients can activate pre-trained seasonal cohorts in 7–10 business days, while brand-new dedicated teams launch cleanly in 14 business days from scope approval.",
      },
    ],
    sortOrder: 1,
    published: true,
  },
  {
    id: "lead-generation",
    number: "02",
    category: "front-office",
    categoryLabel: "Front-Office & Growth",
    title: "Lead Generation",
    tag: "Outbound SDRs • Pipeline Qualification & Appointments",
    description:
      "Dedicated B2B and B2C sales development teams driving researched outbound outreach, lead qualification, and booked demos for your closers.",
    image:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80",
    link: "/services/lead-generation",
    contactHref: "/contact?service=lead-generation",
    metricLabel: "Qualified Pipeline",
    metricValue: "3.2x Lift",
    slaSummary: "100% CRM logged",
    deliverables: [
      "Targeted Account Research & List Building",
      "Multi-Channel Outbound (Phone, Email & Social)",
      "Inbound Speed-to-Lead Qualification",
      "Executive Calendar & Demo Scheduling",
      "CRM Hygiene & Pipeline Enrichment",
      "Customer Win-Back & Renewal Campaigns",
    ],
    detailHeadline:
      "Researched outbound sales teams that fill calendars with qualified buyers.",
    longDescription:
      "Your Account Executives should spend their day closing deals—not chasing cold lists or cleaning CRM notes. Aura builds dedicated Sales Development teams who research target accounts, run thoughtful multi-touch outreach, qualify genuine buying intent, and hand warm meetings directly to your sales team.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "Regional & Global",
    workflows: [
      {
        number: "01",
        title: "ICP Research & Contact Data Verification",
        description:
          "Before a single call or email goes out, our research analysts build clean prospect lists matched to your ideal company size, geography, and decision-maker titles—verifying emails and direct dials to protect domain health and connect rates.",
        slaTarget: "97%+ valid contacts",
      },
      {
        number: "02",
        title: "Personalized Multi-Channel Outreach",
        description:
          "Dedicated SDRs execute structured phone, email, and social touchpoints written in natural, consultative business English. Every cadence adapts weekly based on real reply sentiment and objection patterns rather than blasting generic spam.",
        slaTarget: "Daily activity SLA",
      },
      {
        number: "03",
        title: "Inbound Speed-to-Lead & Discovery Qualification",
        description:
          "Website demo requests and content leads are contacted within minutes, qualified cleanly against your BANT or MEDDIC criteria, and booked directly onto the right Account Executive's calendar with full discovery notes.",
        slaTarget: "< 5m inbound follow-up",
      },
      {
        number: "04",
        title: "Renewal, Upsell & Churned Account Win-Back",
        description:
          "Structured outbound check-ins re-engage dormant trials, schedule annual renewal calls, and uncover seat-expansion opportunities—turning overlooked CRM segments into predictable recurring revenue.",
        slaTarget: "+22% reactivation lift",
      },
    ],
    podRoles: [
      {
        code: "01 // PIPELINE",
        role: "Dedicated Sales Development Reps (SDRs)",
        focus:
          "Articulate, consultative outbound and inbound reps trained on your product value, buyer personas, and real-world objection handling.",
      },
      {
        code: "02 // DATA & OPS",
        role: "Sales Research & CRM Analyst",
        focus:
          "Maintains clean prospect lists, enriches company signals, tracks email deliverability, and logs every call outcome accurately inside your CRM.",
      },
      {
        code: "03 // COACHING",
        role: "Outbound Team Lead",
        focus:
          "Reviews call recordings daily, refines talk tracks with your VP of Sales, monitors show-up rates, and delivers clear weekly pipeline conversion reports.",
      },
    ],
    impactMetrics: [
      { label: "Inbound Lead Response Time", baseline: "4–18 hours avg", withAura: "< 5 min target" },
      { label: "Qualified Demo Show-Up Rate", baseline: "62% unverified", withAura: "86%+ confirmed" },
      { label: "Account Executive Selling Time", baseline: "45% admin drag", withAura: "80%+ active closing" },
      { label: "Cost per Qualified Meeting", baseline: "100% domestic SDR", withAura: "38–45% lower CAC" },
    ],
    faqs: [
      {
        question: "Do your SDRs sound scripted or robotic on cold calls?",
        answer:
          "Never. We train our SDRs around natural discovery frameworks and real objection conversations so prospects feel like they are speaking with a knowledgeable member of your internal growth team.",
      },
      {
        question: "Will the outreach team work directly inside our CRM and dialer?",
        answer:
          "Yes. Every call recording, email touchpoint, qualification note, and booked meeting is logged directly inside your existing CRM so you own 100% of the pipeline data.",
      },
      {
        question: "How do you ensure meetings booked are actually qualified?",
        answer:
          "We agree on strict qualification criteria with your sales leaders upfront—such as company size, role seniority, active need, and timeline—and your Team Lead audits qualification notes before handing off meetings.",
      },
      {
        question: "Can we start with a small pilot team before scaling headcount?",
        answer:
          "Yes. Many clients start with 3 dedicated SDRs in a single region to validate messaging and conversion benchmarks, then expand into additional markets once ROI is proven.",
      },
      {
        question: "How do you protect our brand reputation and email deliverability?",
        answer:
          "We follow strict opt-out compliance (GDPR/CAN-SPAM), warm secondary sending domains responsibly, verify every address before outreach, and cap daily volume per inbox.",
      },
    ],
    sortOrder: 2,
    published: true,
  },
  {
    id: "technical-support",
    number: "03",
    category: "technical-data",
    categoryLabel: "Technical & Data Ops",
    title: "Technical Support",
    tag: "Tier 1–3 ITIL Helpdesk • API, SaaS & Hardware Triage",
    description:
      "Technically fluent Tier 1–3 support engineers resolving software bugs, SSO setup, and incident alerts in under 45 seconds.",
    image:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80",
    link: "/services/technical-support",
    contactHref: "/contact?service=technical-support",
    metricLabel: "P1 Triage Speed",
    metricValue: "45 sec",
    slaSummary: "89% Tier-1/2 FCR",
    deliverables: [
      "24/7 Tier 1 & Tier 2 Technical Helpdesk",
      "API, Webhook & Error Log Troubleshooting",
      "SAML/SSO & User Permission Configuration",
      "P1/P2 Severity Incident Triage & Routing",
      "Bug Reproduction & Clean Engineering Tickets",
      "Help Center & Runbook Documentation Updates",
    ],
    detailHeadline:
      "Technical support engineers who solve real issues before they reach R&D.",
    longDescription:
      "When product engineers spend half their week answering configuration tickets and reproducing user bugs, your roadmap stalls. Aura hires technically fluent Tier 1–3 support specialists who inspect logs, debug integrations, resolve 89% of technical tickets independently, and send clean reproduction packets when true code fixes are needed.",
    deploymentWindow: "14 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "Tier 1–2 Software & Account Troubleshooting",
        description:
          "Live troubleshooting for login errors, permission roles, workspace setup, browser/mobile bugs, and third-party app connectors. Specialists guide end-users step by step via chat, screenshare, or email until the issue is confirmed fixed.",
        slaTarget: "89% Tier-1/2 FCR",
      },
      {
        number: "02",
        title: "API, Webhook & Log Inspection",
        description:
          "Trained technical engineers review HTTP status codes, JSON payloads, webhook retries, and SAML/SSO metadata to isolate client-side misconfigurations from genuine platform defects—cutting unnecessary engineering escalations dramatically.",
        slaTarget: "-35 pts R&D escalations",
      },
      {
        number: "03",
        title: "24/7 Critical Incident Triage & Status Updates",
        description:
          "Round-the-clock monitoring of high-severity alerts with structured P1/P2 triage checklists, rapid on-call paging when thresholds trip, and calm, transparent customer status updates during active incidents.",
        slaTarget: "< 45s P1 response",
      },
      {
        number: "04",
        title: "Knowledge Base & Runbook Maintenance",
        description:
          "Whenever a new product release or recurring bug surfaces, our technical leads draft clear troubleshooting guides, internal macros, and customer help-center articles—permanently reducing repeat ticket volume.",
        slaTarget: "Weekly doc updates",
      },
    ],
    podRoles: [
      {
        code: "01 // DIAGNOSTICS",
        role: "Tier 1–2 Technical Support Engineers",
        focus:
          "Computer-science and IT-background specialists fluent in web apps, APIs, SQL basics, SSO/SAML, and structured diagnostic workflows.",
      },
      {
        code: "02 // ESCALATION",
        role: "Senior Escalation Lead (Tier-3 Liaison)",
        focus:
          "Validates complex bug reports, checks reproduction environments, and coordinates directly with your internal engineering leads during release cycles.",
      },
      {
        code: "03 // GOVERNANCE",
        role: "Technical QA & SLA Lead",
        focus:
          "Audits technical accuracy, checks escalation packet completeness, tracks mean time to resolution (MTTR), and hosts weekly engineering syncs.",
      },
    ],
    impactMetrics: [
      { label: "Critical P1 Triage Time", baseline: "15–25 min delays", withAura: "45 sec median" },
      { label: "Engineering Escalation Rate", baseline: "40–45% pushed to R&D", withAura: "< 10% verified bugs" },
      { label: "Technical First-Contact Resolution", baseline: "61% basic scripts", withAura: "89% resolved L1/L2" },
      { label: "Contractual SLA Adherence", baseline: "91% overnight gaps", withAura: "99.8% 24/7 match" },
    ],
    faqs: [
      {
        question: "What technical background do your Tier-2 support specialists have?",
        answer:
          "We screen specifically for hands-on troubleshooting skills—such as reading REST API logs, debugging SSO/OAuth setups, browser DevTools, SQL queries, and ITIL incident workflows—tailored to your exact software stack.",
      },
      {
        question: "How do you prevent engineers from receiving incomplete bug escalations?",
        answer:
          "Every escalated ticket follows a mandatory engineering template including reproduction steps, affected tenant/user IDs, log snippets, screenshots, and severity confirmation—reviewed by our Escalation Lead first.",
      },
      {
        question: "Can Aura cover overnight and weekend P1 alerts so our developers can sleep?",
        answer:
          "Yes. Our follow-the-sun shifts across APAC, EMEA, and Americas timezones put alert daytime engineers on your queue 24/7, paging your on-call developers only for confirmed critical outages.",
      },
      {
        question: "How does your team stay up to date when we ship weekly product updates?",
        answer:
          "Your Technical Team Lead attends your release briefings, reviews changelog notes ahead of launch, and runs rapid 20-minute micro-trainings so every shift is prepared before features go live.",
      },
      {
        question: "How is customer environment access kept secure?",
        answer:
          "Specialists work only on locked, company-managed workstations with SSO/MFA, least-privilege role access, IP allowlisting, and full audit logging across SOC-2 Type II and ISO 27001 controls.",
      },
    ],
    sortOrder: 3,
    published: true,
  },
  {
    id: "back-office-operations",
    number: "04",
    category: "technical-data",
    categoryLabel: "Technical & Data Ops",
    title: "Back-Office Operations",
    tag: "KYC/KYB Verification • Data Entry, Moderation & Logistics",
    description:
      "High-accuracy back-office specialists executing KYC/KYB reviews, catalog management, content moderation, and supply chain paperwork 24/7.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    link: "/services/back-office-operations",
    contactHref: "/contact?service=back-office-operations",
    metricLabel: "Audit Accuracy",
    metricValue: "99.6%",
    slaSummary: "< 4h turnaround",
    deliverables: [
      "KYC, KYB & Identity Document Audits",
      "Marketplace Catalog & SKU Standardization",
      "Trust, Safety & Content Moderation",
      "Logistics Dispatch & Customs Paperwork",
      "CRM Data Cleansing & Deduplication",
      "AI Training Data Labeling & QA Review",
    ],
    detailHeadline:
      "High-precision back-office execution that clears bottlenecks around the clock.",
    longDescription:
      "Slow document checks, messy product catalogs, and unreviewed compliance queues silently choke revenue growth. Aura assigns dedicated back-office analysts inside clean-desk delivery centers to process high-volume operational tasks 24/7—backed by multi-step quality sampling and strict turnaround SLAs.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "KYC, KYB & Merchant Onboarding Verification",
        description:
          "Thorough review of identity documents, corporate filings, beneficial ownership records, and watchlist alerts so legitimate customers get approved in hours instead of waiting weeks—while flagging high-risk anomalies cleanly for compliance officers.",
        slaTarget: "< 4h verification SLA",
      },
      {
        number: "02",
        title: "E-Commerce Catalog & Marketplace Data Ops",
        description:
          "Accurate SKU onboarding, product attribute enrichment, pricing checks, image compliance verification, and taxonomy cleanup across thousands of vendor listings so shoppers find accurate products without broken pages.",
        slaTarget: "99.6% data accuracy",
      },
      {
        number: "03",
        title: "Trust, Safety & Policy Moderation",
        description:
          "Round-the-clock review of user listings, seller reviews, flagged accounts, and community posts under documented safety guidelines—keeping marketplaces clean and compliant while protecting specialist wellbeing.",
        slaTarget: "< 15m priority review",
      },
      {
        number: "04",
        title: "Logistics, Dispatch & Freight Documentation",
        description:
          "Pre-clearance audits of Bills of Lading, commercial invoices, HS codes, and carrier rate confirmations—plus overnight shipment exception tracking so freight keeps moving smoothly across ports and time zones.",
        slaTarget: "Same-day clearance",
      },
    ],
    podRoles: [
      {
        code: "01 // EXECUTION",
        role: "Back-Office Operations Analysts",
        focus:
          "Detail-driven specialists trained on your exact verification rules, database workflows, and exception handling checklists inside secure hubs.",
      },
      {
        code: "02 // VERIFICATION",
        role: "Senior Quality Auditor",
        focus:
          "Performs secondary spot-checks on high-risk cases, tracks defect root causes, and maintains a verified 99.6%+ accuracy ledger every week.",
      },
      {
        code: "03 // MANAGEMENT",
        role: "Operations Delivery Lead",
        focus:
          "Balances daily queue backlogs, forecasts seasonal volume spikes, and delivers transparent throughput and turnaround reports to your leadership.",
      },
    ],
    impactMetrics: [
      { label: "Document & Data Accuracy", baseline: "93% manual ad-hoc", withAura: "99.6% audited" },
      { label: "Merchant / KYC Onboarding Time", baseline: "5–19 business days", withAura: "< 4 hours SLA" },
      { label: "Backlog Queue Clearance", baseline: "Growing weekend lag", withAura: "Zero 24/7 backlog" },
      { label: "Unit Processing Cost", baseline: "100% onshore admin", withAura: "40–48% lower cost" },
    ],
    faqs: [
      {
        question: "How do you maintain 99.6%+ accuracy on repetitive back-office tasks?",
        answer:
          "We pair clear step-by-step SOP checklists with automated random quality sampling—every analyst's work is audited weekly, and high-risk items (like large merchant approvals) go through a two-pair-of-eyes review.",
      },
      {
        question: "Can we hire Aura for a one-time backlog cleanup or data migration?",
        answer:
          "Yes. Our Project-Based model is built specifically for 2-to-12 week initiatives like historical backlog clearance, CRM deduplication, or product catalog migrations without long-term retainer commitments.",
      },
      {
        question: "How do you protect sensitive passports, bank statements, and PII?",
        answer:
          "All regulated back-office work runs inside badge-restricted clean-desk wings with disabled USB ports, blocked downloads/screenshots, encrypted virtual desktops, and audited SOC-2 Type II / ISO 27001 controls.",
      },
      {
        question: "How is productivity tracked on non-voice back-office queues?",
        answer:
          "Every workflow is measured by agreed throughput per hour, turnaround SLA, and audited accuracy rate—summarized in clean weekly dashboards so you pay for real output.",
      },
      {
        question: "Can back-office analysts also send follow-up emails to customers when documents are missing?",
        answer:
          "Yes. Many clients run blended workflows where analysts both review submitted paperwork and handle polite email or chat outreach to collect missing files quickly.",
      },
    ],
    sortOrder: 4,
    published: true,
  },
  {
    id: "finance-operations",
    number: "05",
    category: "corporate-creative",
    categoryLabel: "Corporate & Specialized",
    title: "Finance & Specialized Operations",
    tag: "AP/AR Reconciliation • Billing, Claims & Dispute Ops",
    description:
      "Trained finance and compliance specialists handling AP/AR bookkeeping, chargeback disputes, billing recovery, and healthcare claims accurately.",
    image:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=80",
    link: "/services/finance-operations",
    contactHref: "/contact?service=finance-operations",
    metricLabel: "Ledger Precision",
    metricValue: "99.8%",
    slaSummary: "PCI & HIPAA ready",
    deliverables: [
      "Accounts Payable & Receivable Processing",
      "Bank, Gateway & Payout Reconciliation",
      "Chargeback Evidence & Dispute Arbitration",
      "Subscription Billing & Failed-Payment Recovery",
      "Healthcare Eligibility & Claims Follow-Up",
      "Month-End Close Support & Audit Prep",
    ],
    detailHeadline:
      "Disciplined finance operations built for clean books and faster cash flow.",
    longDescription:
      "Billing errors, unresolved chargebacks, and slow invoice reconciliation tie up working capital and drain your senior finance staff. Aura deploys accounting-trained specialists inside PCI-DSS and SOC-2 audited environments to execute daily AP/AR, payment matching, disputes, and claims processing with spotless documentation.",
    deploymentWindow: "14–18 Days",
    coverageWindow: "Business & Extended",
    workflows: [
      {
        number: "01",
        title: "Accounts Payable, Receivable & Invoice Matching",
        description:
          "Daily three-way PO matching, vendor invoice coding, expense receipt audits, and polite AR collections follow-up inside your existing accounting software—keeping month-end close predictable and stress-free.",
        slaTarget: "99.8% coding accuracy",
      },
      {
        number: "02",
        title: "Chargeback & Payment Dispute Arbitration",
        description:
          "Timely compilation of transaction logs, delivery confirmations, and policy records to challenge friendly fraud and card-network disputes before issuer deadlines pass—recovering lost merchant revenue systematically.",
        slaTarget: "+31% dispute win rate",
      },
      {
        number: "03",
        title: "Insurance & Healthcare Revenue Cycle Support",
        description:
          "HIPAA-compliant insurance eligibility verification before appointments, clean claim submission reviews, and payer denial follow-ups that reduce rework and speed up provider reimbursement.",
        slaTarget: "< 12h verification",
      },
      {
        number: "04",
        title: "Subscription Billing & Voluntary Churn Recovery",
        description:
          "Proactive outreach on failed recurring cards, invoice adjustments, enterprise PO renewals, and refund audits—protecting recurring revenue while giving billing customers fast, clear answers.",
        slaTarget: "24h billing close",
      },
    ],
    podRoles: [
      {
        code: "01 // SPECIALISTS",
        role: "Finance & Billing Operations Analysts",
        focus:
          "Accounting- and commerce-degree professionals experienced with modern ERP, billing, payment gateway, and healthcare claims workflows.",
      },
      {
        code: "02 // CONTROLS",
        role: "Financial QA & Reconciliation Reviewer",
        focus:
          "Verifies reconciliation exceptions, enforces dual-approval guardrails on adjustments, and maintains clean audit trails for external accountants.",
      },
      {
        code: "03 // OVERSIGHT",
        role: "Finance Operations Lead",
        focus:
          "Coordinates close calendars with your Controller or VP of Finance, tracks DSO/recovery metrics, and manages strict role-based security controls.",
      },
    ],
    impactMetrics: [
      { label: "Invoice & Ledger Accuracy", baseline: "95.5% manual backlog", withAura: "99.8% audited" },
      { label: "Month-End Close Cycle", baseline: "10–14 business days", withAura: "4–5 business days" },
      { label: "Chargeback Recovery Rate", baseline: "24% uncontested", withAura: "55%+ documented wins" },
      { label: "Finance Admin Overhead", baseline: "100% domestic team", withAura: "Up to 45% saved" },
    ],
    faqs: [
      {
        question: "Do Aura specialists ever have direct authority to wire funds or move money?",
        answer:
          "No. We enforce strict maker-checker segregation of duties—our team prepares, reconciles, and flags batches inside your accounting system while final payment release always remains under your internal leadership.",
      },
      {
        question: "Are your finance teams PCI-DSS and HIPAA compliant?",
        answer:
          "Yes. Payment-handling desks follow PCI-DSS Level 1 controls, and healthcare billing specialists operate inside HIPAA-governed workstations with signed Business Associate Agreements.",
      },
      {
        question: "Can you work inside our existing ERP and billing tools?",
        answer:
          "Yes. Our analysts work directly inside your existing cloud accounting, ERP, payment processor, or EHR billing platforms via SSO with full action-level audit logs.",
      },
      {
        question: "How do you handle busy quarter-end or tax-season volume spikes?",
        answer:
          "We plan close calendars with your Controller ahead of time and can layer additional reconciliation analysts cleanly for quarter-end or audit crunch periods.",
      },
      {
        question: "What qualifications do your finance operations specialists hold?",
        answer:
          "Candidates hold degrees in Accounting, Finance, or Business Administration plus practical B2B reconciliation, dispute, or revenue-cycle experience verified through skills testing before hire.",
      },
    ],
    sortOrder: 5,
    published: true,
  },
  {
    id: "hr-business-support",
    number: "06",
    category: "corporate-creative",
    categoryLabel: "Corporate & Specialized",
    title: "HR & Business Support",
    tag: "Recruiting Coordination • Onboarding & Executive Ops",
    description:
      "Organized HR coordinators and executive operations specialists handling candidate scheduling, employee onboarding, payroll prep, and admin.",
    image:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80",
    link: "/services/hr-business-support",
    contactHref: "/contact?service=hr-business-support",
    metricLabel: "Onboarding Speed",
    metricValue: "4 Days",
    slaSummary: "100% confidential",
    deliverables: [
      "Candidate Sourcing & Resume Pre-Screening",
      "Interview Panel Scheduling & ATS Updates",
      "New-Hire Onboarding & Document Collection",
      "Timesheet, Leave & Payroll Pre-Audit Prep",
      "Employee Helpdesk & Policy Q&A Support",
      "Executive Calendar, Travel & Board Support",
    ],
    detailHeadline:
      "Dependable HR and business operations that keep your people moving fast.",
    longDescription:
      "Growing companies lose top candidates and burn out People teams when interview scheduling, onboarding paperwork, and executive admin pile up. Aura embeds confidential, detail-oriented HR and business support specialists who keep hiring pipelines warm, new hires welcomed on time, and leadership calendars organized.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "Regional & Global",
    workflows: [
      {
        number: "01",
        title: "Recruiting Coordination & Candidate Experience",
        description:
          "Prompt candidate replies, multi-timezone panel interview scheduling, ATS status hygiene, and structured resume screening against hiring rubrics—cutting time-to-interview and giving every applicant a polished first impression.",
        slaTarget: "< 4h candidate reply",
      },
      {
        number: "02",
        title: "Employee Onboarding & Compliance Paperwork",
        description:
          "End-to-end checklist tracking from signed offer letter through background checks, tax/ID form collection, IT equipment requests, and day-one welcome schedules—shrinking onboarding cycles from weeks to four days.",
        slaTarget: "4-day ready-to-start",
      },
      {
        number: "03",
        title: "Timesheet, Attendance & Payroll Pre-Audits",
        description:
          "Accurate verification of hourly timesheets, PTO balances, shift differentials, and contractor invoices before payroll cutoff dates so your finance team runs error-free pay cycles every period.",
        slaTarget: "99.9% payroll accuracy",
      },
      {
        number: "04",
        title: "Executive & Operations Administration",
        description:
          "Confidential inbox triage, complex multi-city travel planning, vendor contract tracking, meeting minutes, and weekly executive deck formatting for C-suite and VP leaders.",
        slaTarget: "Same-day turnaround",
      },
    ],
    podRoles: [
      {
        code: "01 // PEOPLE OPS",
        role: "HR & Recruiting Coordinators",
        focus:
          "Warm, detail-focused coordinators experienced with modern ATS and HRIS platforms, multi-timezone scheduling, and confidential employee records.",
      },
      {
        code: "02 // EXECUTIVE",
        role: "Executive Business Associates",
        focus:
          "Senior administrative partners skilled in calendar orchestration, travel logistics, vendor coordination, and crisp written communication.",
      },
      {
        code: "03 // PRIVACY",
        role: "People Ops Team Lead",
        focus:
          "Enforces strict employee data privacy, monitors candidate response times, and ensures seamless backup coverage during PTO.",
      },
    ],
    impactMetrics: [
      { label: "New-Hire Onboarding Cycle", baseline: "2–3 weeks lag", withAura: "4 business days" },
      { label: "Interview Scheduling Speed", baseline: "3–5 days back-and-forth", withAura: "Same-day confirmed" },
      { label: "HR Team Strategic Capacity", baseline: "65% manual admin", withAura: "3x more people focus" },
      { label: "Payroll Prep Error Rate", baseline: "3–5% manual fixes", withAura: "< 0.1% pre-audited" },
    ],
    faqs: [
      {
        question: "How do you protect confidential employee salaries and HR documents?",
        answer:
          "Every HR coordinator signs strict confidentiality NDAs and accesses your HRIS solely through role-restricted logins inside audited, clean-desk environments with zero local downloads.",
      },
      {
        question: "Can your team schedule interviews across US, European, and APAC time zones?",
        answer:
          "Yes. Our global hubs cover overlapping business hours so candidates and hiring managers across different continents receive same-day calendar confirmations.",
      },
      {
        question: "What happens if our dedicated coordinator takes vacation or sick leave?",
        answer:
          "Every HR and executive support account includes a documented SOP handbook and a cross-trained backup specialist so your inbox, interviews, and onboarding checklists never stall.",
      },
      {
        question: "Can we combine Recruiting Coordination with Onboarding Administration in one role?",
        answer:
          "Yes. For growing teams hiring 5–30 people per quarter, a dedicated People Operations Coordinator can manage both interview scheduling and new-hire onboarding seamlessly.",
      },
      {
        question: "Do your specialists work directly inside our ATS and HRIS?",
        answer:
          "Yes. We work inside your existing ATS, HRIS, calendar, and document tools so every candidate record and employee checklist remains 100% inside your own workspace.",
      },
    ],
    sortOrder: 6,
    published: true,
  },
  {
    id: "digital-creative",
    number: "07",
    category: "corporate-creative",
    categoryLabel: "Corporate & Specialized",
    title: "Digital & Creative Services",
    tag: "Brand Design • Campaign Assets, UI/UX & Localization",
    description:
      "Dedicated graphic designers, UI specialists, and content producers shipping brand-consistent campaigns, web pages, and localized assets fast.",
    image:
      "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=80",
    link: "/services/digital-creative",
    contactHref: "/contact?service=digital-creative",
    metricLabel: "Asset Turnaround",
    metricValue: "24–48h",
    slaSummary: "100% IP owned",
    deliverables: [
      "Paid Social & Performance Ad Creatives",
      "Marketing Landing Pages & UI Components",
      "Sales Pitch Decks & Executive Reports",
      "Short-Form Motion & Product Explainers",
      "Multi-Market Creative Localization",
      "Email Templates & Lifecycle Campaign Art",
    ],
    detailHeadline:
      "Dedicated creative teams that ship on-brand assets in 24 to 48 hours.",
    longDescription:
      "Waiting two weeks on traditional agencies—or juggling unreliable freelancers—slows down every marketing launch. Aura builds dedicated creative production teams immersed in your exact design system and brand guidelines, delivering campaign ads, landing pages, decks, and localized variations on predictable 24–48 hour turnarounds.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "Daily Sprint Cadence",
    workflows: [
      {
        number: "01",
        title: "Performance Marketing & Campaign Production",
        description:
          "Rapid creation of multi-size static and animated ad sets for paid social, display networks, and email launches—giving growth marketers fresh creative variants every week for continuous A/B testing.",
        slaTarget: "24–48h turnaround",
      },
      {
        number: "02",
        title: "Web UI Components & Landing Page Design",
        description:
          "Clean, responsive landing pages, product graphics, and reusable UI components built directly inside your existing design system tokens so engineering and marketing ship pages faster.",
        slaTarget: "Pixel-accurate specs",
      },
      {
        number: "03",
        title: "Executive Decks, Case Studies & Motion Assets",
        description:
          "Polished board presentations, investor decks, downloadable whitepapers, and crisp 15–60 second product motion clips that elevate how your sales team presents to enterprise buyers.",
        slaTarget: "Same-day revisions",
      },
      {
        number: "04",
        title: "Regional Creative & Content Localization",
        description:
          "Culturally accurate adaptation of campaign banners, app screenshots, PDFs, and marketing copy across European, Middle Eastern, and APAC languages—including RTL layout accuracy.",
        slaTarget: "12+ market formats",
      },
    ],
    podRoles: [
      {
        code: "01 // DESIGN",
        role: "Senior Brand & UI Designers",
        focus:
          "Dedicated visual designers fluent in modern design systems, typography, responsive web layouts, and high-converting campaign creative.",
      },
      {
        code: "02 // MOTION",
        role: "Motion & Production Specialists",
        focus:
          "Produces short-form video edits, animated UI walkthroughs, ad variations, and clean production exports across all channels.",
      },
      {
        code: "03 // QUALITY",
        role: "Creative Traffic & QA Lead",
        focus:
          "Manages sprint intake priorities, verifies strict brand guideline alignment before delivery, and keeps 24–48 hour turnaround commitments reliable.",
      },
    ],
    impactMetrics: [
      { label: "Standard Creative Turnaround", baseline: "5–10 agency days", withAura: "24–48 hours SLA" },
      { label: "Weekly Ad Testing Velocity", baseline: "4–6 variants / mo", withAura: "30+ variants / mo" },
      { label: "Brand Guideline Consistency", baseline: "Fragmented freelancers", withAura: "100% locked system" },
      { label: "Creative Production Cost", baseline: "High agency retainers", withAura: "Up to 50% saved" },
    ],
    faqs: [
      {
        question: "Do we own 100% of the source files and intellectual property?",
        answer:
          "Yes, completely. Every editable source file, vector asset, presentation deck, and motion project created by your dedicated team belongs 100% to your company from day one.",
      },
      {
        question: "Can your designers work directly inside our existing design system and brand book?",
        answer:
          "Yes. During onboarding, our Creative QA Lead documents your typography, spacing rules, color tokens, and tone examples so every asset matches your in-house work seamlessly.",
      },
      {
        question: "How do we submit briefs and track active design requests?",
        answer:
          "We work inside your preferred project board or set up a simple prioritized intake queue with daily status updates and predictable 24–48 hour delivery windows.",
      },
      {
        question: "How are feedback rounds and revisions handled?",
        answer:
          "Revisions run on crisp same-day or next-morning turnarounds—managed directly by your Creative Lead without surprise hourly overages.",
      },
      {
        question: "Can we bundle Creative Production with our Customer Experience or SDR team?",
        answer:
          "Yes. Many growing companies pair a dedicated Creative Designer with their Outbound SDR or CX team so sales decks, help-center visuals, and marketing campaigns stay completely aligned.",
      },
    ],
    sortOrder: 7,
    published: true,
  },
  {
    id: "uk-accountancy",
    number: "08",
    category: "corporate-creative",
    categoryLabel: "Corporate & Specialized",
    title: "UK Accountancy",
    tag: "HMRC & Companies House • MTD VAT, CT600, PAYE & Year-End",
    description:
      "Dedicated UK-trained accounting specialists delivering MTD VAT returns, monthly bookkeeping, RTI payroll, CIS, SA100/CT600 prep, and statutory accounts.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80",
    link: "/services/uk-accountancy",
    contactHref: "/contact?service=uk-accountancy",
    metricLabel: "Working Paper Accuracy",
    metricValue: "99.9%",
    slaSummary: "UK GAAP & HMRC ready",
    deliverables: [
      "Monthly Bookkeeping & Management Accounts",
      "MTD VAT Preparation & Digital Submissions",
      "Statutory Year-End Accounts (FRS 102 / 105)",
      "Corporation Tax (CT600) & SA100 Drafts",
      "UK PAYE, RTI Payroll & Auto-Enrolment",
      "CIS Deductions & Companies House Filings",
    ],
    detailHeadline:
      "UK accountancy and practice support built for HMRC precision.",
    longDescription:
      "Peak Self Assessment surges before 31 January, statutory 9-month Companies House deadlines, and continuous Making Tax Digital reporting quickly overload both UK Chartered practices and growing SME finance desks. Aura embeds dedicated UK-trained accountants fluent in UK GAAP (FRS 102 and FRS 105), MTD for VAT and Income Tax, PAYE/RTI payroll, and CIS compliance—working cleanly inside your existing cloud ledgers and tax suites under strict UK GDPR governance.",
    deploymentWindow: "14–18 Days",
    coverageWindow: "UK GMT / BST Hours",
    workflows: [
      {
        number: "01",
        title: "Digital Bookkeeping, Management Accounts & MTD VAT",
        description:
          "Daily bank feed reconciliations, supplier and sales ledger coding, CIS Domestic Reverse Charge verification, and monthly or quarterly MTD-compliant VAT schedules built with complete digital links for HMRC review.",
        slaTarget: "MTD-ready monthly close",
      },
      {
        number: "02",
        title: "Statutory Year-End Accounts (FRS 102 & FRS 105)",
        description:
          "Trial balance cleanup, fixed asset schedules, accruals and prepayments, director loan reconciliations, and compliant micro-entity (FRS 105) or small-company (FRS 102 Section 1A) draft statutory accounts ready for partner sign-off and Companies House submission.",
        slaTarget: "5–7 day draft pack",
      },
      {
        number: "03",
        title: "Corporation Tax (CT600), Self Assessment (SA100) & CIS",
        description:
          "Tax-adjusted profit computations, Capital Allowances schedules, draft CT600 packs with iXBRL tagging workflows, high-volume SA100 returns for directors, sole traders, and landlords, plus monthly Construction Industry Scheme (CIS) subcontractor verification and returns.",
        slaTarget: "Zero missed deadlines",
      },
      {
        number: "04",
        title: "UK Payroll (PAYE / RTI), Auto-Enrolment & Secretarial",
        description:
          "Accurate weekly and monthly gross-to-net UK payroll, SSP/SMP calculations, workplace pension auto-enrolment assessments, Full Payment Submissions (FPS) and EPS on or before payday, P60/P11D prep, and Companies House Confirmation Statement (CS01) tracking.",
        slaTarget: "On-or-before payday RTI",
      },
    ],
    podRoles: [
      {
        code: "01 // ACCOUNTS & TAX",
        role: "UK Bookkeeping & Tax Semi-Seniors",
        focus:
          "ACCA/CIMA-track and finance professionals trained specifically in UK GAAP, HMRC VAT schemes, CT600/SA100 computations, CIS, and RTI payroll rules.",
      },
      {
        code: "02 // TECHNICAL QA",
        role: "Senior UK Accounts Reviewer",
        focus:
          "Audits working paper files against FRS 102/105 checklists, validates VAT and PAYE control reconciliations, and prepares crisp query logs for your UK partner or Finance Director.",
      },
      {
        code: "03 // GOVERNANCE",
        role: "Accountancy Delivery Lead",
        focus:
          "Manages statutory filing calendars across VAT quarters, 9-month Companies House windows, and January Self Assessment surges while enforcing strict UK GDPR controls.",
      },
    ],
    impactMetrics: [
      { label: "Working Paper & Tax Draft Accuracy", baseline: "94% seasonal backlog", withAura: "99.9% reviewed drafts" },
      { label: "Year-End Statutory Draft Turnaround", baseline: "4–6 weeks partner wait", withAura: "5–7 business days" },
      { label: "Peak Self Assessment Throughput", baseline: "Overtime & capacity cap", withAura: "3x Jan-31 volume" },
      { label: "UK Practice & Finance Overhead", baseline: "100% onshore salary + NI", withAura: "Up to 48% saved" },
    ],
    faqs: [
      {
        question: "Do you support UK accountancy practices as well as direct UK businesses?",
        answer:
          "Yes. We operate white-label back-office delivery pods for UK Chartered and Certified practices—preparing draft accounts, CT600/SA100 computations, and VAT packs for partner sign-off—as well as dedicated bookkeeping and payroll desks for UK companies.",
      },
      {
        question: "Are your accountants trained in UK GAAP (FRS 102 / FRS 105) and HMRC MTD rules?",
        answer:
          "Yes. Specialists undergo structured training on FRS 102 Section 1A, FRS 105 micro-entity reporting, Making Tax Digital (VAT and ITSA readiness), CIS Domestic Reverse Charge, PAYE Real Time Information, and Companies House deadlines.",
      },
      {
        question: "Will our clients need to switch UK accounting or tax software?",
        answer:
          "Not at all. Our UK Accountancy teams log directly into your existing cloud ledgers, practice management portals, receipt-capture tools, and tax filing suites via secure SSO/VPN access—keeping all client data inside your environment.",
      },
      {
        question: "How do you maintain UK GDPR and HMRC client confidentiality?",
        answer:
          "Every specialist works inside ISO 27001 and SOC-2 Type II audited clean-desk wings with UK GDPR data processing addendums, encrypted virtual desktops, zero local file storage, and dual-review access governance.",
      },
      {
        question: "Can we scale capacity for the January 31 Self Assessment deadline or VAT quarter-end?",
        answer:
          "Yes. We align staffing forecasts with your practice calendar ahead of Q4/January Self Assessment peaks and corporate year-end waves so turnaround times stay within 5–7 business days year-round.",
      },
    ],
    sortOrder: 8,
    published: true,
  },
];
