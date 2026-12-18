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
    tag: "24/7 Omnichannel Support • Voice, Live Chat & Email",
    description:
      "Dedicated customer care teams delivering warm, accurate support across phone, live chat, email, and social—aligned to your brand tone.",
    image:
      "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=1000&q=80",
    link: "/services/customer-experience",
    contactHref: "/contact?service=customer-experience",
    metricLabel: "CSAT Target",
    metricValue: "94%+",
    slaSummary: "< 60s live reply",
    deliverables: [
      "Inbound Voice & VIP Customer Care",
      "Real-Time Live Chat & In-App Support",
      "Email & Helpdesk Ticket Resolution",
      "Social Media Care & Review Responses",
      "Multilingual Support Coverage",
      "Seasonal Peak Surge Staffing",
    ],
    detailHeadline:
      "Human, responsive customer support built for lasting brand loyalty.",
    longDescription:
      "Every customer conversation shapes retention and repeat revenue. Aura Connect builds dedicated full-time customer support teams trained exclusively on your products, policies, and tone of voice—resolving inquiries across voice, live chat, email, and social channels clearly without robotic scripts.",
    deploymentWindow: "14–21 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "Inbound Voice & VIP Customer Care",
        description:
          "Trained voice specialists handle billing questions, account updates, order inquiries, and sensitive escalations with genuine empathy and short hold times. VIP queues route priority customers directly to senior agents who know their history.",
        slaTarget: "< 45s answer target",
      },
      {
        number: "02",
        title: "Real-Time Live Chat & In-App Messaging",
        description:
          "Fast, natural live chat support that guides buyers through checkout questions, subscription updates, and quick troubleshooting. Agents balance active chats carefully without copy-pasting generic lines, keeping customer satisfaction consistently high.",
        slaTarget: "< 60s first reply",
      },
      {
        number: "03",
        title: "Email, Helpdesk & Escalation Management",
        description:
          "Clear, policy-accurate written replies tagged cleanly by issue type so your product and operations teams see why customers reach out. Complex cases arrive with crisp summaries before handoff to your internal leads.",
        slaTarget: "< 2h ticket reply",
      },
      {
        number: "04",
        title: "Social Care & Peak Seasonal Scaling",
        description:
          "Timely responses across public comments and direct messages protect brand trust during product launches and holidays. Pre-trained reserve cohorts ramp up in 10 days to handle seasonal traffic jumps calmly.",
        slaTarget: "10-day surge ramp",
      },
    ],
    podRoles: [
      {
        code: "01 // FRONTLINE",
        role: "Dedicated Customer Care Specialists",
        focus:
          "Full-time, brand-trained agents assigned exclusively to your account across voice, live chat, email, and social—never split across competing clients.",
      },
      {
        code: "02 // QUALITY",
        role: "Assigned QA & Training Coach",
        focus:
          "Reviews real calls, chats, and tickets every week against your brand scorecard, runs joint calibration calls with your managers, and keeps playbooks up to date.",
      },
      {
        code: "03 // LEADERSHIP",
        role: "Operations Team Lead",
        focus:
          "Manages daily shift adherence, live queue coverage, PTO backup, and weekly performance summaries—serving as your single accountable point of contact.",
      },
    ],
    impactMetrics: [
      { label: "Customer Satisfaction (CSAT)", baseline: "84% industry avg", withAura: "94%+ benchmark" },
      { label: "First-Contact Resolution (FCR)", baseline: "66% shared floors", withAura: "85%+ target" },
      { label: "Live Chat & Voice Response", baseline: "4–12 min waits", withAura: "Under 60 seconds" },
      { label: "Total Operating Overhead", baseline: "100% local hiring", withAura: "Up to 50% saved" },
    ],
    faqs: [
      {
        question: "Will our customer care agents also handle other clients on the same shift?",
        answer:
          "No. Under our Dedicated Teams model, every agent works 100% exclusively on your brand, your products, and your tone of voice. If you only need after-hours or overflow help, our Shared Operations option is available separately.",
      },
      {
        question: "Which timezones and languages can you cover?",
        answer:
          "We run structured shifts aligned to Americas, EMEA, and APAC business hours, with fluent English specialists and multilingual talent sourced to match your global customer footprint.",
      },
      {
        question: "Do we need to switch our helpdesk or phone software to work with Aura?",
        answer:
          "Not at all. Our teams log directly into your existing helpdesk, CRM, and cloud phone tools using role-based access, so all customer history and reporting stays inside your own workspace.",
      },
      {
        question: "How do you prevent agent burnout and high turnover?",
        answer:
          "We prioritize a supportive workplace with competitive pay, paid onboarding, clear progression into QA and Team Lead roles, and realistic workloads—keeping experienced specialists on your account long-term.",
      },
      {
        question: "How fast can we scale up for Black Friday, launches, or sudden spikes?",
        answer:
          "Existing clients can activate pre-trained seasonal cohorts in 7–10 business days, while brand-new dedicated teams typically launch within 14–21 business days of scope approval.",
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
    tag: "Outbound SDRs • B2B Prospecting & Appointment Setting",
    description:
      "Dedicated B2B and B2C sales development teams running researched outbound outreach, lead qualification, and booked demos for your closers.",
    image:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80",
    link: "/services/lead-generation",
    contactHref: "/contact?service=lead-generation",
    metricLabel: "Pipeline Lift",
    metricValue: "2.5x–3x",
    slaSummary: "100% CRM logged",
    deliverables: [
      "Targeted Account Research & List Building",
      "Multi-Channel Outbound (Phone, Email & LinkedIn)",
      "Inbound Speed-to-Lead Qualification",
      "Executive Calendar & Demo Scheduling",
      "CRM Hygiene & Contact Enrichment",
      "Renewal & Dormant Account Win-Back",
    ],
    detailHeadline:
      "Researched outbound sales teams that fill calendars with qualified buyers.",
    longDescription:
      "Your Account Executives should focus on closing deals—not chasing cold spreadsheets or cleaning CRM records. Aura Connect builds dedicated Sales Development teams who research ideal accounts, run consultative multi-channel outreach, verify genuine interest, and book warm meetings straight onto your sales calendar.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "Global Shifts",
    workflows: [
      {
        number: "01",
        title: "ICP Research & Contact Verification",
        description:
          "Before any call or email goes out, our research analysts build targeted prospect lists matched to your ideal industry, company size, and decision-maker roles—verifying work emails and direct dials to protect deliverability.",
        slaTarget: "95%+ verified lists",
      },
      {
        number: "02",
        title: "Consultative Multi-Channel Outreach",
        description:
          "Dedicated SDRs execute structured phone, email, and social touchpoints written in clear, natural business English. Messaging evolves weekly based on real buyer replies and objections instead of blasting generic templates.",
        slaTarget: "Daily activity targets",
      },
      {
        number: "03",
        title: "Inbound Speed-to-Lead Qualification",
        description:
          "Website demo inquiries and marketing leads are contacted promptly, qualified cleanly against your BANT or MEDDIC criteria, and booked straight onto the right Account Executive's calendar with full context.",
        slaTarget: "< 10m inbound reply",
      },
      {
        number: "04",
        title: "Renewal, Upsell & Win-Back Campaigns",
        description:
          "Friendly outbound check-ins re-engage stalled trials, book annual renewal calls, and spot expansion opportunities—turning quiet CRM segments into steady recurring revenue.",
        slaTarget: "Weekly pipeline report",
      },
    ],
    podRoles: [
      {
        code: "01 // PIPELINE",
        role: "Dedicated Sales Development Reps (SDRs)",
        focus:
          "Articulate outbound and inbound reps trained on your product value, target personas, and natural consultative discovery calls.",
      },
      {
        code: "02 // DATA & OPS",
        role: "Sales Research & CRM Analyst",
        focus:
          "Builds clean prospect lists, enriches company buying signals, monitors sender health, and keeps every call outcome logged in your CRM.",
      },
      {
        code: "03 // COACHING",
        role: "Outbound Team Lead",
        focus:
          "Reviews call recordings daily, refines messaging with your sales head, tracks meeting show rates, and delivers clear weekly conversion summaries.",
      },
    ],
    impactMetrics: [
      { label: "Inbound Lead Response Time", baseline: "4–18 hours avg", withAura: "Under 10 minutes" },
      { label: "Booked Demo Show-Up Rate", baseline: "60% unconfirmed", withAura: "82%+ confirmed" },
      { label: "AE Active Selling Time", baseline: "45% prospecting drag", withAura: "75%+ closing focus" },
      { label: "Cost per Qualified Meeting", baseline: "100% local SDR cost", withAura: "40–50% lower CAC" },
    ],
    faqs: [
      {
        question: "Do your SDRs sound scripted or pushy on cold calls?",
        answer:
          "Never. We train our SDRs around natural discovery conversations and genuine buyer curiosity so prospects feel like they are speaking with a well-informed member of your internal sales team.",
      },
      {
        question: "Will the outreach team work directly inside our CRM and dialer?",
        answer:
          "Yes. Every call log, email sequence, qualification note, and booked meeting lives directly inside your existing CRM so you keep full visibility and data ownership.",
      },
      {
        question: "How do you make sure booked meetings are genuinely qualified?",
        answer:
          "We define clear qualification criteria with your sales leadership upfront—company size, decision-maker role, active need, and timeframe—and our Team Lead checks notes before handoff.",
      },
      {
        question: "Can we start with a small pilot before expanding headcount?",
        answer:
          "Yes. Many clients start with 2–3 dedicated SDRs in a focused territory to validate scripts and conversion rates, then scale smoothly once pipeline ROI is clear.",
      },
      {
        question: "How do you protect our brand reputation and email deliverability?",
        answer:
          "We follow GDPR and CAN-SPAM opt-out standards, warm secondary domains responsibly, verify every email before sending, and enforce sensible daily sending limits.",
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
    tag: "Tier 1–2 IT Helpdesk • SaaS, API & Cloud Troubleshooting",
    description:
      "Technically fluent Tier 1–2 support engineers resolving software issues, SSO setup, and product bugs before they interrupt your developers.",
    image:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80",
    link: "/services/technical-support",
    contactHref: "/contact?service=technical-support",
    metricLabel: "Tier 1–2 FCR",
    metricValue: "84%+",
    slaSummary: "< 3m urgent triage",
    deliverables: [
      "24/7 Tier 1 & Tier 2 Technical Helpdesk",
      "API, Webhook & Error Log Troubleshooting",
      "SAML/SSO & User Permission Setup",
      "Severity Triage & Escalation Routing",
      "Bug Reproduction & Clean Jira/Linear Tickets",
      "Help Center & Runbook Updates",
    ],
    detailHeadline:
      "Technical support engineers who solve real issues before they reach R&D.",
    longDescription:
      "When product engineers spend half their week answering configuration tickets and chasing missing bug screenshots, your roadmap slows down. Aura Connect hires technically fluent Tier 1–2 support specialists who read logs, debug integrations, resolve the majority of tickets independently, and pass clean reproduction packets whenever code changes are required.",
    deploymentWindow: "14–18 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "Tier 1–2 Software & Account Troubleshooting",
        description:
          "Hands-on troubleshooting for login issues, role permissions, workspace setup, browser/mobile bugs, and third-party connectors. Specialists guide users clearly via chat, email, or screenshare until resolved.",
        slaTarget: "84%+ Tier 1–2 FCR",
      },
      {
        number: "02",
        title: "API, Webhook & Log Diagnostics",
        description:
          "Trained technical engineers review HTTP status codes, JSON payloads, webhook retries, and SSO settings to separate customer configuration mistakes from actual platform bugs—freeing up your internal developers.",
        slaTarget: "-25 pts R&D escalations",
      },
      {
        number: "03",
        title: "24/7 Incident Triage & Status Communication",
        description:
          "Continuous monitoring of urgent queues with clear severity checklists, prompt on-call escalation for genuine outages, and calm, transparent updates to affected customers.",
        slaTarget: "< 3m urgent triage",
      },
      {
        number: "04",
        title: "Knowledge Base & Runbook Maintenance",
        description:
          "Whenever new features ship or recurring questions appear, our technical leads draft crisp help-center guides and internal troubleshooting steps—cutting repeat ticket volume month after month.",
        slaTarget: "Weekly doc updates",
      },
    ],
    podRoles: [
      {
        code: "01 // DIAGNOSTICS",
        role: "Tier 1–2 Technical Support Engineers",
        focus:
          "IT and computer-science background specialists comfortable with SaaS platforms, REST APIs, SQL basics, SSO/OAuth, and structured diagnostics.",
      },
      {
        code: "02 // ESCALATION",
        role: "Senior Technical Lead",
        focus:
          "Reviews complex bug tickets, verifies reproduction steps, and coordinates directly with your internal engineering leads during product releases.",
      },
      {
        code: "03 // QUALITY",
        role: "Technical QA & Reporting Lead",
        focus:
          "Audits technical accuracy, checks escalation ticket completeness, tracks resolution speed, and joins your weekly product-support sync.",
      },
    ],
    impactMetrics: [
      { label: "Urgent Incident Triage", baseline: "20–35 min waits", withAura: "Under 3 minutes" },
      { label: "Engineering Escalation Rate", baseline: "40%+ sent to R&D", withAura: "Under 16% true bugs" },
      { label: "Technical First-Contact Fix", baseline: "58% scripted desks", withAura: "84%+ L1/L2 resolved" },
      { label: "Support Engineering Overhead", baseline: "100% onshore hire", withAura: "Up to 50% saved" },
    ],
    faqs: [
      {
        question: "What technical background do your Tier-2 support specialists have?",
        answer:
          "We screen candidates with practical troubleshooting tests—reading REST API responses, debugging browser DevTools and SSO setups, basic SQL lookups, and structured ticket documentation matched to your stack.",
      },
      {
        question: "How do you stop engineers from getting incomplete bug reports?",
        answer:
          "Every escalated ticket follows an agreed engineering checklist—reproduction steps, account IDs, console or API log snippets, screenshots, and confirmed severity—reviewed by our Technical Lead first.",
      },
      {
        question: "Can Aura cover overnight and weekend alerts so our developers stay rested?",
        answer:
          "Yes. Our timezone-aligned shifts keep alert specialists on your queue around the clock, waking your on-call developers only for verified high-severity outages.",
      },
      {
        question: "How does the team stay current when we release weekly updates?",
        answer:
          "Your Technical Lead reviews release notes ahead of deployment and runs focused shift briefings so every specialist knows new workflows before customers ask.",
      },
      {
        question: "How is customer environment access kept secure?",
        answer:
          "Specialists work on locked company-managed workstations with SSO/MFA, least-privilege role permissions, VPN/IP restrictions, and clean-desk security policies.",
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
    tag: "KYC/KYB Verification • Data Processing, Catalog & Logistics",
    description:
      "Detail-focused back-office teams executing KYC/KYB reviews, product catalog updates, content moderation, and logistics paperwork accurately.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    link: "/services/back-office-operations",
    contactHref: "/contact?service=back-office-operations",
    metricLabel: "Audit Accuracy",
    metricValue: "98%+",
    slaSummary: "Same-day turnaround",
    deliverables: [
      "KYC, KYB & Identity Document Reviews",
      "E-Commerce Catalog & SKU Management",
      "Marketplace Moderation & Trust Review",
      "Logistics Dispatch & Customs Paperwork",
      "CRM Data Cleansing & Deduplication",
      "AI Data Labeling & QA Verification",
    ],
    detailHeadline:
      "Accurate back-office operations that clear daily bottlenecks reliably.",
    longDescription:
      "Slow document approvals, messy product catalogs, and unreviewed admin queues quietly hold back revenue. Aura Connect assigns dedicated back-office analysts inside access-controlled workspaces to process high-volume operational tasks reliably—backed by two-step quality checks and clear daily throughput reporting.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "KYC, KYB & Merchant Onboarding Verification",
        description:
          "Careful checks of identity documents, company filings, ownership records, and screening alerts so genuine customers get approved fast—while unusual cases are flagged cleanly for your compliance team.",
        slaTarget: "Same-day turnaround",
      },
      {
        number: "02",
        title: "E-Commerce Catalog & Marketplace Data Ops",
        description:
          "Clean SKU onboarding, product attribute enrichment, pricing audits, image compliance checks, and category cleanup across growing vendor catalogs so shoppers see accurate listings.",
        slaTarget: "98%+ data accuracy",
      },
      {
        number: "03",
        title: "Trust, Safety & Listing Moderation",
        description:
          "Consistent review of merchant listings, customer reviews, flagged accounts, and community posts under documented brand guidelines—keeping your platform safe and trustworthy.",
        slaTarget: "Priority queue review",
      },
      {
        number: "04",
        title: "Logistics, Dispatch & Freight Documentation",
        description:
          "Pre-clearance reviews of Bills of Lading, commercial invoices, HS codes, and carrier rate confirmations—plus overnight shipment tracking so freight moves without avoidable port delays.",
        slaTarget: "Daily clearance",
      },
    ],
    podRoles: [
      {
        code: "01 // EXECUTION",
        role: "Back-Office Operations Analysts",
        focus:
          "Detail-oriented specialists trained on your exact verification rules, database platforms, and exception checklists inside managed workspaces.",
      },
      {
        code: "02 // VERIFICATION",
        role: "Senior Quality Reviewer",
        focus:
          "Conducts structured spot-checks and dual reviews on sensitive cases, tracks defect causes, and reports verified accuracy weekly.",
      },
      {
        code: "03 // MANAGEMENT",
        role: "Operations Delivery Lead",
        focus:
          "Balances daily queue backlogs, plans around peak cycles, and sends clear throughput and turnaround summaries to your leadership.",
      },
    ],
    impactMetrics: [
      { label: "Document & Data Accuracy", baseline: "91% ad-hoc admin", withAura: "98%+ audited" },
      { label: "Merchant / KYC Review Time", baseline: "5–10 business days", withAura: "Same-day close" },
      { label: "Backlog Queue Clearance", baseline: "Growing weekly lag", withAura: "Daily zero-lag flow" },
      { label: "Back-Office Unit Cost", baseline: "100% local admin", withAura: "45–55% lower cost" },
    ],
    faqs: [
      {
        question: "How do you maintain high accuracy on repetitive back-office tasks?",
        answer:
          "We combine clear step-by-step SOP checklists with structured quality sampling every week—and high-stakes items like merchant approvals go through a second-pair-of-eyes review.",
      },
      {
        question: "Can we hire Aura for a one-time backlog cleanup or data migration?",
        answer:
          "Yes. Our Project-Based model is built for 2-to-12 week initiatives like historical backlog clearance, CRM deduplication, or product catalog migrations without long-term retainers.",
      },
      {
        question: "How do you protect sensitive IDs, financial records, and customer PII?",
        answer:
          "Regulated back-office queues run inside access-controlled clean-desk floors on locked workstations with disabled USB ports, blocked local downloads, and NDA/GDPR governance.",
      },
      {
        question: "How is productivity measured on non-voice back-office queues?",
        answer:
          "Each workflow tracks clear items processed per shift, turnaround speed, and reviewed accuracy—shared in straightforward weekly reports so you always see tangible output.",
      },
      {
        question: "Can back-office analysts also message customers when documents are missing?",
        answer:
          "Yes. Many clients run blended workflows where analysts both verify paperwork and handle polite email or chat follow-ups to collect missing documents quickly.",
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
      "Accounting-trained specialists handling AP/AR processing, bank reconciliation, billing recovery, chargebacks, and healthcare claims cleanly.",
    image:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=80",
    link: "/services/finance-operations",
    contactHref: "/contact?service=finance-operations",
    metricLabel: "Ledger Accuracy",
    metricValue: "99%+",
    slaSummary: "Maker-checker controls",
    deliverables: [
      "Accounts Payable & Receivable Processing",
      "Bank, Gateway & Payout Reconciliation",
      "Chargeback Evidence & Dispute Support",
      "Subscription Billing & Failed-Payment Recovery",
      "Healthcare Eligibility & Claims Follow-Up",
      "Month-End Close Support & Audit Prep",
    ],
    detailHeadline:
      "Disciplined finance operations built for clean books and steadier cash flow.",
    longDescription:
      "Invoice backlogs, uncontested chargebacks, and messy reconciliations tie up working capital and pull senior finance staff into manual admin. Aura Connect deploys accounting-trained specialists working inside strict role-based controls to keep AP/AR, payment matching, disputes, and claims organized every day.",
    deploymentWindow: "14–18 Days",
    coverageWindow: "Global & Extended",
    workflows: [
      {
        number: "01",
        title: "Accounts Payable, Receivable & Invoice Matching",
        description:
          "Daily PO matching, supplier invoice coding, expense receipt checks, and polite AR collections follow-up directly inside your existing accounting software—making month-end close calm and predictable.",
        slaTarget: "99%+ coding accuracy",
      },
      {
        number: "02",
        title: "Chargeback & Payment Dispute Support",
        description:
          "Prompt compilation of transaction records, delivery proofs, and refund policies to contest invalid disputes before card-network deadlines pass—protecting merchant revenue cleanly.",
        slaTarget: "Before-deadline filing",
      },
      {
        number: "03",
        title: "Healthcare Eligibility & Claims Follow-Up",
        description:
          "Privacy-governed insurance benefit checks ahead of clinic visits, clean claim reviews, and payer denial follow-ups that cut rework and speed up provider reimbursement.",
        slaTarget: "Same-day checks",
      },
      {
        number: "04",
        title: "Subscription Billing & Failed-Payment Recovery",
        description:
          "Friendly outreach on expired cards, invoice updates, PO renewals, and refund checks—protecting recurring revenue while giving billing customers quick, clear answers.",
        slaTarget: "24h billing close",
      },
    ],
    podRoles: [
      {
        code: "01 // SPECIALISTS",
        role: "Finance & Billing Operations Analysts",
        focus:
          "Commerce and accounting graduates experienced with cloud ERP, billing platforms, payment gateways, and claims reconciliation.",
      },
      {
        code: "02 // CONTROLS",
        role: "Financial QA & Reconciliation Reviewer",
        focus:
          "Checks reconciliation variances, enforces maker-checker preparation rules, and keeps clean working trails for your external auditors.",
      },
      {
        code: "03 // OVERSIGHT",
        role: "Finance Operations Lead",
        focus:
          "Aligns monthly close calendars with your Controller or Finance Director, tracks recovery metrics, and enforces strict access governance.",
      },
    ],
    impactMetrics: [
      { label: "Invoice & Ledger Accuracy", baseline: "94% manual backlog", withAura: "99%+ dual-reviewed" },
      { label: "Month-End Close Cycle", baseline: "10–14 business days", withAura: "5–6 business days" },
      { label: "Dispute Recovery Rate", baseline: "22% uncontested", withAura: "50%+ documented wins" },
      { label: "Finance Admin Overhead", baseline: "100% local team", withAura: "Up to 50% saved" },
    ],
    faqs: [
      {
        question: "Do Aura specialists ever have authority to wire funds or release payments?",
        answer:
          "No. We follow strict maker-checker segregation—our analysts prepare, code, and reconcile batches inside your accounting platform while final payment approval always stays with your leadership.",
      },
      {
        question: "How do you protect sensitive payment and patient billing records?",
        answer:
          "Payment and healthcare desks operate inside access-controlled clean-desk floors using masked audio, screen-only virtual sessions, staff NDAs, and strict role permissions.",
      },
      {
        question: "Can you work directly inside our existing ERP and billing platforms?",
        answer:
          "Yes. Our analysts log into your existing cloud accounting, ERP, payment processor, or EHR billing tools via SSO so every action stays logged inside your environment.",
      },
      {
        question: "How do you handle busy quarter-end or audit crunch periods?",
        answer:
          "We map close calendars with your finance lead ahead of time and can add extra reconciliation capacity smoothly around quarter-end or annual audits.",
      },
      {
        question: "What qualifications do your finance operations specialists hold?",
        answer:
          "Specialists hold Accounting, Finance, or Commerce degrees alongside practical B2B reconciliation, billing, or claims experience verified via skills testing before hire.",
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
    tag: "Recruiting Coordination • Onboarding & Executive Admin",
    description:
      "Organized HR coordinators and executive operations associates managing interview scheduling, new-hire onboarding, payroll prep, and admin.",
    image:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=900&q=80",
    link: "/services/hr-business-support",
    contactHref: "/contact?service=hr-business-support",
    metricLabel: "Onboarding Cycle",
    metricValue: "4 Days",
    slaSummary: "100% confidential",
    deliverables: [
      "Candidate Sourcing & Resume Pre-Screening",
      "Interview Scheduling & ATS Management",
      "New-Hire Onboarding & Document Checklists",
      "Timesheet, Leave & Payroll Pre-Audit Prep",
      "Employee Helpdesk & Policy Q&A Support",
      "Executive Calendar, Travel & Deck Support",
    ],
    detailHeadline:
      "Dependable HR and business operations that keep your people moving fast.",
    longDescription:
      "Growing companies lose great candidates and stretch People teams thin when interview scheduling, onboarding checklists, and executive admin pile up. Aura Connect embeds discreet, detail-oriented HR and business associates who keep hiring pipelines responsive, new hires welcomed on time, and leadership schedules organized.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "Global Shifts",
    workflows: [
      {
        number: "01",
        title: "Recruiting Coordination & Candidate Experience",
        description:
          "Prompt candidate replies, multi-timezone interview scheduling, ATS status hygiene, and initial resume screening against your rubrics—shortening time-to-interview and giving every applicant a polished experience.",
        slaTarget: "Same-day scheduling",
      },
      {
        number: "02",
        title: "Employee Onboarding & Compliance Paperwork",
        description:
          "End-to-end checklist tracking from signed offer letter through reference checks, tax/ID collection, equipment requests, and day-one schedules—making every new hire feel ready from day one.",
        slaTarget: "4-day onboarding prep",
      },
      {
        number: "03",
        title: "Timesheet, Leave & Payroll Pre-Checks",
        description:
          "Careful review of hourly timesheets, leave balances, shift allowances, and contractor invoices ahead of payroll cutoff so your finance team runs clean pay cycles.",
        slaTarget: "99%+ pre-audit accuracy",
      },
      {
        number: "04",
        title: "Executive & Operations Administration",
        description:
          "Confidential inbox triage, multi-city travel planning, vendor contract reminders, meeting minutes, and clean presentation formatting for founders and leadership teams.",
        slaTarget: "Same-day turnaround",
      },
    ],
    podRoles: [
      {
        code: "01 // PEOPLE OPS",
        role: "HR & Recruiting Coordinators",
        focus:
          "Warm, detail-driven coordinators familiar with modern ATS and HRIS platforms, multi-timezone calendars, and confidential employee records.",
      },
      {
        code: "02 // EXECUTIVE",
        role: "Executive Business Associates",
        focus:
          "Experienced administrative partners skilled in calendar orchestration, travel logistics, vendor coordination, and crisp written communication.",
      },
      {
        code: "03 // PRIVACY",
        role: "People Ops Team Lead",
        focus:
          "Oversees strict employee data confidentiality, monitors candidate response speed, and ensures smooth backup coverage during leave.",
      },
    ],
    impactMetrics: [
      { label: "New-Hire Onboarding Prep", baseline: "2–3 weeks lag", withAura: "4 business days" },
      { label: "Interview Scheduling Speed", baseline: "3–5 days back-and-forth", withAura: "Same-day confirmed" },
      { label: "HR Team Strategic Time", baseline: "60% manual admin", withAura: "2.5x more people focus" },
      { label: "Payroll Prep Adjustments", baseline: "3–5% manual fixes", withAura: "< 0.5% pre-checked" },
    ],
    faqs: [
      {
        question: "How do you protect confidential employee salaries and HR documents?",
        answer:
          "Every HR coordinator signs strict confidentiality NDAs and accesses your HRIS solely through role-restricted logins inside clean-desk workspaces with zero local file downloads.",
      },
      {
        question: "Can your team schedule interviews across North America, Europe, Middle East, and APAC timezones?",
        answer:
          "Yes. Our shift hours align directly with your hiring managers and candidates so calendar invites go out the same day without overnight lag.",
      },
      {
        question: "What happens if our dedicated coordinator takes leave?",
        answer:
          "Every HR and executive support account includes a documented SOP handbook and a cross-trained backup associate so interviews and onboarding never pause.",
      },
      {
        question: "Can we combine Recruiting Coordination with Onboarding Admin in one role?",
        answer:
          "Yes. For growing teams hiring steadily each quarter, one dedicated People Operations Coordinator can manage both interview scheduling and onboarding smoothly.",
      },
      {
        question: "Do your specialists work directly inside our ATS and HRIS?",
        answer:
          "Yes. We work inside your existing ATS, HRIS, email, and calendar tools so every candidate and employee record stays 100% inside your own systems.",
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
      "Dedicated graphic designers, UI specialists, and motion producers shipping brand-consistent campaigns, web pages, and decks on fast turnarounds.",
    image:
      "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=80",
    link: "/services/digital-creative",
    contactHref: "/contact?service=digital-creative",
    metricLabel: "Turnaround",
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
      "Waiting two weeks on traditional agencies—or juggling inconsistent freelancers—slows down every campaign launch. Aura Connect embeds dedicated designers immersed in your exact brand book and design system, shipping ads, landing pages, pitch decks, and localized variations on reliable 24–48 hour turnarounds.",
    deploymentWindow: "10–14 Days",
    coverageWindow: "Daily Sprint Cadence",
    workflows: [
      {
        number: "01",
        title: "Performance Marketing & Campaign Production",
        description:
          "Steady production of multi-format static and animated ad sets for paid social, display, and email launches—giving growth teams fresh creative variations every week for A/B testing.",
        slaTarget: "24–48h delivery",
      },
      {
        number: "02",
        title: "Web UI Components & Landing Page Design",
        description:
          "Clean, responsive landing pages, product visuals, and reusable UI components built inside your existing design system so marketing and developers launch faster.",
        slaTarget: "System-accurate specs",
      },
      {
        number: "03",
        title: "Executive Decks, Case Studies & Motion Clips",
        description:
          "Polished board presentations, client pitch decks, downloadable PDFs, and crisp 15–60 second product clips that elevate how your sales team presents.",
        slaTarget: "Next-day revisions",
      },
      {
        number: "04",
        title: "Regional Creative & Content Localization",
        description:
          "Accurate adaptation of campaign banners, app visuals, brochures, and marketing copy across Americas, European, Middle Eastern, and APAC markets—including RTL layouts.",
        slaTarget: "Multi-market formats",
      },
    ],
    podRoles: [
      {
        code: "01 // DESIGN",
        role: "Senior Brand & UI Designers",
        focus:
          "Dedicated visual designers skilled in modern design systems, clean typography, responsive web layouts, and high-converting marketing creative.",
      },
      {
        code: "02 // MOTION",
        role: "Motion & Production Specialists",
        focus:
          "Creates short-form video edits, animated product walkthroughs, ad cutdowns, and ready-to-publish exports across all channels.",
      },
      {
        code: "03 // QUALITY",
        role: "Creative Traffic & QA Lead",
        focus:
          "Manages daily sprint priorities, verifies brand-guideline consistency before delivery, and keeps 24–48 hour turnaround timelines dependable.",
      },
    ],
    impactMetrics: [
      { label: "Standard Asset Turnaround", baseline: "5–10 agency days", withAura: "24–48 hours" },
      { label: "Monthly Creative Output", baseline: "6–8 variants / mo", withAura: "25+ variants / mo" },
      { label: "Brand System Consistency", baseline: "Fragmented freelancers", withAura: "100% on-guideline" },
      { label: "Creative Production Cost", baseline: "High agency retainers", withAura: "Up to 50% saved" },
    ],
    faqs: [
      {
        question: "Do we own 100% of the source files and intellectual property?",
        answer:
          "Yes, completely. Every editable Figma, Adobe, presentation, and motion source file created by your dedicated team belongs 100% to your company from day one.",
      },
      {
        question: "Can your designers work directly inside our existing design system and brand book?",
        answer:
          "Yes. During onboarding, our Creative Lead maps your typography, spacing rules, color palette, and layout examples so every asset matches your internal work seamlessly.",
      },
      {
        question: "How do we submit briefs and track active design requests?",
        answer:
          "We work right inside your existing project board—or set up a simple shared queue—with daily progress updates and predictable 24–48 hour delivery windows.",
      },
      {
        question: "How are feedback rounds and revisions handled?",
        answer:
          "Revisions run on crisp same-day or next-morning turnarounds, managed by your Creative Lead without surprise hourly billing.",
      },
      {
        question: "Can we pair Creative Production with our Customer Experience or SDR team?",
        answer:
          "Yes. Many clients combine a dedicated designer with their outbound SDR or CX team so pitch decks, help-center graphics, and campaigns stay completely aligned.",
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
      "Dedicated UK-trained accountants delivering MTD VAT returns, monthly bookkeeping, RTI payroll, CIS, SA100/CT600 drafts, and statutory accounts.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80",
    link: "/services/uk-accountancy",
    contactHref: "/contact?service=uk-accountancy",
    metricLabel: "Review Accuracy",
    metricValue: "99%+",
    slaSummary: "UK GAAP & HMRC ready",
    deliverables: [
      "Monthly Bookkeeping & Management Accounts",
      "MTD VAT Preparation & Digital Schedules",
      "Statutory Year-End Accounts (FRS 102 / 105)",
      "Corporation Tax (CT600) & SA100 Drafts",
      "UK PAYE, RTI Payroll & Auto-Enrolment",
      "CIS Deductions & Companies House Prep",
    ],
    detailHeadline:
      "UK accountancy outsourcing built for HMRC and Companies House precision.",
    longDescription:
      "January 31 Self Assessment peaks, 9-month Companies House statutory deadlines, and quarterly Making Tax Digital filings quickly stretch UK accountancy practices and SME finance teams. Aura Connect embeds dedicated UK-trained accounting specialists fluent in UK GAAP (FRS 102 & FRS 105), MTD VAT, PAYE/RTI payroll, and CIS compliance—working natively inside your existing cloud ledgers and tax software under strict UK GDPR governance.",
    deploymentWindow: "14–18 Days",
    coverageWindow: "UK GMT / BST Hours",
    workflows: [
      {
        number: "01",
        title: "Digital Bookkeeping, Management Accounts & MTD VAT",
        description:
          "Daily bank feed reconciliations, purchase and sales ledger coding, CIS Domestic Reverse Charge checks, and monthly or quarterly MTD-ready VAT schedules prepared with full digital audit trails.",
        slaTarget: "MTD-ready monthly close",
      },
      {
        number: "02",
        title: "Statutory Year-End Accounts (FRS 102 & FRS 105)",
        description:
          "Trial balance cleanup, fixed asset registers, accruals and prepayments, director loan reconciliations, and compliant micro-entity (FRS 105) or small-company (FRS 102 Section 1A) draft packs ready for UK partner review.",
        slaTarget: "5–7 day draft pack",
      },
      {
        number: "03",
        title: "Corporation Tax (CT600), Self Assessment (SA100) & CIS",
        description:
          "Tax-adjusted profit computations, Capital Allowances schedules, draft CT600 packs, high-volume SA100 returns for directors, sole traders, and landlords, plus monthly CIS subcontractor verification and returns.",
        slaTarget: "Ahead-of-deadline prep",
      },
      {
        number: "04",
        title: "UK Payroll (PAYE / RTI), Auto-Enrolment & Secretarial",
        description:
          "Weekly and monthly gross-to-net UK payroll, SSP/SMP calculations, workplace pension auto-enrolment checks, Full Payment Submissions (FPS) and EPS on or before payday, P60/P11D prep, and CS01 tracking.",
        slaTarget: "On-time payday RTI",
      },
    ],
    podRoles: [
      {
        code: "01 // ACCOUNTS & TAX",
        role: "UK Bookkeeping & Tax Semi-Seniors",
        focus:
          "ACCA/CIMA-track and finance specialists trained in UK GAAP, HMRC VAT rules, CT600/SA100 computations, CIS, and PAYE/RTI payroll.",
      },
      {
        code: "02 // TECHNICAL QA",
        role: "Senior UK Accounts Reviewer",
        focus:
          "Reviews working paper packs against FRS 102/105 checklists, checks VAT and PAYE control accounts, and prepares clear query logs for your UK partner.",
      },
      {
        code: "03 // GOVERNANCE",
        role: "Accountancy Delivery Lead",
        focus:
          "Coordinates statutory calendars across VAT quarters, Companies House deadlines, and January Self Assessment peaks under strict UK GDPR controls.",
      },
    ],
    impactMetrics: [
      { label: "Working Paper Review Quality", baseline: "93% seasonal rush", withAura: "99%+ dual-reviewed" },
      { label: "Year-End Draft Turnaround", baseline: "4–6 weeks backlog", withAura: "5–7 business days" },
      { label: "Peak Self Assessment Capacity", baseline: "Partner overtime cap", withAura: "2.5x Jan-31 output" },
      { label: "UK Practice & Finance Overhead", baseline: "100% UK salary + NI", withAura: "Up to 50% saved" },
    ],
    faqs: [
      {
        question: "Do you support UK accountancy practices as well as direct UK businesses?",
        answer:
          "Yes. We operate white-label back-office teams for UK Chartered and Certified accountancy practices—preparing draft statutory accounts, CT600/SA100 returns, and VAT packs for partner sign-off—as well as dedicated bookkeeping and payroll staff for UK SMEs.",
      },
      {
        question: "Are your accountants trained in UK GAAP (FRS 102 / FRS 105) and HMRC MTD rules?",
        answer:
          "Yes. Our specialists work daily with FRS 102 Section 1A, FRS 105 micro-entity accounts, Making Tax Digital (VAT and ITSA readiness), CIS Domestic Reverse Charge, PAYE Real Time Information, and Companies House filings.",
      },
      {
        question: "Will our practice or clients need to switch UK accounting software?",
        answer:
          "Not at all. Our UK Accountancy teams log directly into your existing cloud ledgers (such as Xero, QuickBooks, Sage, FreeAgent), practice management suites, and tax platforms via secure SSO or VPN access.",
      },
      {
        question: "How do you maintain UK GDPR and HMRC client confidentiality?",
        answer:
          "Specialists operate inside access-controlled clean-desk floors under UK GDPR Data Processing Agreements (IDTA/SCCs), encrypted VPN/VDI workspaces, zero local file storage, and dual-review quality checks.",
      },
      {
        question: "Can we add extra capacity for the January 31 Self Assessment deadline?",
        answer:
          "Yes. We plan capacity ahead of Q4 and January Self Assessment surges as well as VAT quarter-ends so draft turnarounds stay inside 5–7 business days all year.",
      },
    ],
    sortOrder: 8,
    published: true,
  },
];
