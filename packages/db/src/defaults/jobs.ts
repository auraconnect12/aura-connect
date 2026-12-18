export type JobDepartment =
  | "Customer Experience"
  | "Technical Support"
  | "UK Accountancy"
  | "Quality Assurance"
  | "Sales & SDR"
  | "Back-Office Ops"
  | "Operations Leadership"
  | (string & {});

export type JobHub =
  | "Global Remote"
  | "Americas Shift"
  | "EMEA Shift"
  | "APAC & Gulf Shift"
  | "On-Site Delivery Center"
  | (string & {});
export type WorkModel = "On-Site" | "Hybrid" | "Remote" | (string & {});
export type ShiftSchedule =
  | "Americas Shift"
  | "EMEA Shift"
  | "Day Shift"
  | "Rotational Shift"
  | "24/7 Follow-the-Sun"
  | (string & {});
export type JobStatus = "published" | "paused" | "closed" | (string & {});

export interface JobPostingRecord {
  id: string;
  slug: string;
  number: string;
  title: string;
  department: JobDepartment;
  hub: JobHub;
  workModel: WorkModel;
  shift: ShiftSchedule;
  experienceBand: string;
  employmentType: "Full-Time" | "Contract" | (string & {});
  compensationRange: string;
  status: JobStatus;
  summary: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  screeningQuestions: string[];
  postedAt: string;
}

export const DEFAULT_JOBS: JobPostingRecord[] = [
  {
    id: "job-01",
    slug: "senior-cx-specialist-bilingual-emea",
    number: "01",
    title: "Senior Customer Experience Specialist (Global Accounts)",
    department: "Customer Experience",
    hub: "EMEA Shift",
    workModel: "Hybrid",
    shift: "EMEA Shift",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "Market-Leading Base + Monthly CSAT Bonus",
    status: "published",
    summary:
      "Own priority omnichannel voice, live chat, and email support queues for international retail, SaaS, and fintech brands.",
    overview:
      "As a Senior Customer Experience Specialist on our international delivery track, you work inside a dedicated client team rather than a crowded shared call room. You resolve complex customer questions with warmth, keep clean CRM notes, and help mentor newer teammates.",
    responsibilities: [
      "Deliver warm, accurate omnichannel support across phone, live chat, and email aligned to our 94%+ CSAT target.",
      "Resolve escalated billing, order, and account recovery inquiries calmly on first contact.",
      "Maintain clean CRM interaction logs, issue tags, and clear end-of-shift handover notes.",
      "Support newly onboarded specialists during their supervised nesting weeks.",
    ],
    requirements: [
      "2–4 years of international customer support or VIP account care experience.",
      "Clear, natural spoken and written English with strong empathy and attention to detail.",
      "Track record of hitting First-Contact Resolution (FCR) and weekly QA benchmarks without sounding scripted.",
      "Available full-time across international business coverage under an on-site or hybrid schedule.",
    ],
    benefits: [
      "Competitive market salary with transparent monthly performance incentives",
      "Comprehensive health insurance coverage and paid annual leave",
      "Paid onboarding through Aura Academy and clear promotion tracks",
      "Modern collaborative operations environment with supportive leadership",
    ],
    screeningQuestions: [
      "Which international markets and support channels (Voice, Live Chat, Email) have you worked with most?",
      "What is your current notice period or earliest available start date?",
    ],
    postedAt: "2026-12-08",
  },
  {
    id: "job-02",
    slug: "tier-2-technical-support-engineer-api-cloud",
    number: "02",
    title: "Tier-2 Technical Support Engineer (SaaS & APIs)",
    department: "Technical Support",
    hub: "Global Remote",
    workModel: "Hybrid",
    shift: "Rotational Shift",
    experienceBand: "2–5 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive Salary + Shift Allowance & Bonus",
    status: "published",
    summary:
      "Diagnose webhook errors, REST API integrations, SSO setups, and SaaS platform tickets for international software clients.",
    overview:
      "Our Tier-2 Technical Support team sits between frontline support and client product engineers. You will inspect HTTP logs and JSON payloads, reproduce software bugs cleanly, write clear escalation notes, and help B2B customers solve technical roadblocks quickly.",
    responsibilities: [
      "Troubleshoot Tier-2 tickets covering REST APIs, webhooks, OAuth/SSO configurations, and SaaS permissions.",
      "Reproduce customer-reported issues in test accounts and capture clear logs before escalating true bugs to R&D.",
      "Coordinate across UK and US shift handovers so open technical tickets keep moving smoothly.",
      "Write clear troubleshooting guides and help-center updates that cut repeat tickets.",
    ],
    requirements: [
      "2–5 years in Tier 1.5/2 technical support, SaaS application support, or IT helpdesk engineering.",
      "Hands-on comfort reading HTTP status codes, JSON payloads, browser DevTools, and basic SQL queries.",
      "Clear written communication able to explain technical fixes simply to non-technical users.",
      "Comfort supporting rotational UK/US business coverage with shift allowances.",
    ],
    benefits: [
      "Competitive base salary plus evening/night shift differential where applicable",
      "Medical coverage + annual technical certification support",
      "Company-managed workstation and hybrid work flexibility after onboarding",
      "Direct growth path into Senior Escalation Lead or Technical Team Lead",
    ],
    screeningQuestions: [
      "Briefly describe a technical API, webhook, or SSO issue you diagnosed and how you found the root cause.",
      "Are you comfortable supporting UK or US business-hour shifts?",
    ],
    postedAt: "2026-12-09",
  },
  {
    id: "job-03",
    slug: "qa-training-calibration-coach",
    number: "03",
    title: "Quality Assurance & Training Coach",
    department: "Quality Assurance",
    hub: "On-Site Delivery Center",
    workModel: "On-Site",
    shift: "Day Shift",
    experienceBand: "3–6 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive Salary + Quarterly QA Leadership Bonus",
    status: "published",
    summary:
      "Lead Aura Academy onboarding cohorts, run weekly QA scorecard reviews, and coach dedicated teams toward consistent 95%+ quality.",
    overview:
      "Quality at Aura Connect is coached openly, never guessed. As a QA & Training Coach, you guide new specialists through brand immersion and practice queues, and run weekly calibration sessions directly with client managers.",
    responsibilities: [
      "Review real customer calls, live chats, and back-office cases weekly against custom brand scorecards.",
      "Co-lead weekly 30-minute calibration calls with client operations leads to keep grading aligned.",
      "Facilitate Aura Academy product training, tone workshops, and supervised nesting sign-offs.",
      "Spot recurring customer friction trends and recommend playbook or macro improvements.",
    ],
    requirements: [
      "3–6 years in BPO Quality Assurance, Training Facilitation, or Operations Coaching.",
      "Proven track record designing practical QA rubrics and delivering constructive 1-on-1 coaching.",
      "Strong command of CSAT, FCR, handle-time, and root-cause quality reporting.",
      "On-site availability at our DHA Phase 3, Lahore delivery center.",
    ],
    benefits: [
      "Comprehensive health coverage and paid annual leave",
      "Sponsored QA and leadership training workshops",
      "Quarterly quality and team-retention performance bonuses",
      "Clear promotion pathway to Quality Operations Manager",
    ],
    screeningQuestions: [
      "How do you align scoring when a client manager and internal QA reviewer disagree on a ticket during calibration?",
      "What is the largest onboarding cohort you have trained or coached?",
    ],
    postedAt: "2026-12-07",
  },
  {
    id: "job-04",
    slug: "enterprise-outbound-sdr-associate",
    number: "04",
    title: "B2B Outbound SDR Associate (Global Markets)",
    department: "Sales & SDR",
    hub: "Americas Shift",
    workModel: "On-Site",
    shift: "Americas Shift",
    experienceBand: "1–3 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive Base + Uncapped Qualified Meeting Commission",
    status: "published",
    summary:
      "Research target B2B accounts, run consultative phone and email outreach, and book vetted discovery calls for client sales teams.",
    overview:
      "Join our dedicated growth desk supporting international SaaS and B2B service clients. Unlike scripted cold-call rooms, Aura SDRs focus on researched account lists, natural discovery conversations, and clean CRM handoffs.",
    responsibilities: [
      "Run daily multi-channel outreach via phone, email, and LinkedIn for assigned UK or US territories.",
      "Research target decision-makers so every touchpoint speaks to real operational priorities.",
      "Qualify prospects accurately against client criteria and log clean notes inside their CRM.",
      "Partner weekly with your Outbound Team Lead to refine messaging and objection handling.",
    ],
    requirements: [
      "1–3 years in B2B sales development, international lead generation, or appointment setting.",
      "Confident, natural spoken English and concise, persuasive written outreach skills.",
      "Strong CRM discipline and motivation to hit weekly qualified-meeting targets.",
      "Availability aligned with UK or US Eastern business hours.",
    ],
    benefits: [
      "Strong base salary plus transparent uncapped commission on qualified meetings",
      "Medical coverage, night-shift allowance (for US shifts), and paid leave",
      "Daily coaching from experienced international sales leads",
      "Fast progression into Senior SDR or Outbound Team Lead",
    ],
    screeningQuestions: [
      "What was your average monthly qualified-meeting attainment in your most recent SDR or outbound role?",
      "Which shift window (UK/GMT or US/EST) do you prefer covering full-time?",
    ],
    postedAt: "2026-12-06",
  },
  {
    id: "job-05",
    slug: "kyc-fraud-compliance-operations-analyst",
    number: "05",
    title: "UK Accountancy & Tax Semi-Senior (ACCA / CA-Inter)",
    department: "UK Accountancy",
    hub: "EMEA Shift",
    workModel: "On-Site",
    shift: "EMEA Shift",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "Market-Leading Salary + ACCA Study Support & Bonus",
    status: "published",
    summary:
      "Prepare monthly UK bookkeeping, MTD VAT returns, FRS 102/105 year-end draft accounts, CT600, and SA100 packs for UK practices.",
    overview:
      "Work directly with UK Chartered accountancy firms and growing UK businesses from our dedicated UK Accountancy desk in DHA Lahore. You will operate natively inside cloud ledgers like Xero, QuickBooks, and UK tax suites under experienced Senior Reviewers.",
    responsibilities: [
      "Manage monthly bookkeeping, bank reconciliations, and MTD VAT schedules for assigned UK SME clients.",
      "Prepare clean FRS 105 / FRS 102 Section 1A statutory year-end draft accounts and working paper packs.",
      "Assist with Corporation Tax (CT600), Self Assessment (SA100), CIS returns, and UK PAYE/RTI payroll.",
      "Respond clearly to UK partner review notes and keep statutory filing calendars on schedule.",
    ],
    requirements: [
      "2–4 years of hands-on UK accounting practice or UK bookkeeping outsourcing experience.",
      "ACCA finalist/affiliate, CA-Inter, or equivalent Accounting & Finance qualification.",
      "Strong working fluency in Xero, QuickBooks Online, Sage, and UK tax/accounts prep tools.",
      "Full-time alignment with UK GMT/BST working hours inside our secure clean-desk office.",
    ],
    benefits: [
      "Competitive salary benchmarked for UK accountancy talent plus seasonal performance bonus",
      "ACCA / ICAEW exam leave and study support",
      "Day-time UK shift hours (no overnight graveyard schedule)",
      "Clear progression to Senior UK Accounts Reviewer and Practice Delivery Lead",
    ],
    screeningQuestions: [
      "Which UK accounting and tax tools (Xero, QuickBooks, TaxCalc, Iris, BrightPay, etc.) do you use daily?",
      "Have you prepared FRS 102/105 year-end accounts or CT600/SA100 drafts independently?",
    ],
    postedAt: "2026-12-09",
  },
  {
    id: "job-06",
    slug: "24-7-omnichannel-customer-care-representative",
    number: "06",
    title: "Omnichannel Customer Support Representative",
    department: "Customer Experience",
    hub: "On-Site Delivery Center",
    workModel: "On-Site",
    shift: "Rotational Shift",
    experienceBand: "1–2 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive Base + Shift Differential & KPI Bonus",
    status: "published",
    summary:
      "Support international e-commerce and SaaS customers across live chat, email, and voice with paid Aura Academy training.",
    overview:
      "Built for clear, empathetic communicators looking for stability, fair KPIs, and real career growth. Every new specialist completes paid Aura Academy onboarding before joining a dedicated brand team.",
    responsibilities: [
      "Help international customers with order tracking, billing questions, and account updates via chat, email, and voice.",
      "Deliver prompt, natural written and spoken replies aligned to sub-60-second live chat targets.",
      "Follow documented SOP workflows accurately and flag emerging customer issues to your Team Lead.",
      "Join weekly coaching huddles and maintain strong schedule reliability.",
    ],
    requirements: [
      "At least 1 year of international live chat, email, or voice customer support experience.",
      "Strong written English grammar, 45+ WPM typing speed, and calm problem-solving habits.",
      "Flexibility for UK, US, or rotational international shifts.",
    ],
    benefits: [
      "Paid Aura Academy onboarding from day one",
      "Medical coverage + night shift allowance where applicable",
      "Modern clean-desk workspace at DHA Phase 3, Lahore",
      "Eligible for Senior Specialist promotion after 6 months of consistent performance",
    ],
    screeningQuestions: [
      "Which channels (Voice, Live Chat, Email) have you supported professionally, and which is your strongest?",
      "Which shift hours (UK/GMT, US/EST, or Rotational) work best for you?",
    ],
    postedAt: "2026-12-09",
  },
  {
    id: "job-07",
    slug: "operations-pod-lead-high-growth-accounts",
    number: "07",
    title: "Operations Team Lead — Client Accounts",
    department: "Operations Leadership",
    hub: "On-Site Delivery Center",
    workModel: "On-Site",
    shift: "24/7 Follow-the-Sun",
    experienceBand: "4+ Years",
    employmentType: "Full-Time",
    compensationRange: "Senior Leadership Package + Quarterly Performance Bonus",
    status: "published",
    summary:
      "Lead dedicated international client teams (10–30 FTE), run weekly client reviews, and mentor frontline specialists and supervisors.",
    overview:
      "Operations Team Leads are the direct point of accountability for our international clients. Coordinating specialists and QA Coaches across shifts, you translate daily forecasts into smooth schedules, protect quality standards, and present clear weekly business reviews.",
    responsibilities: [
      "Own daily delivery quality, CSAT performance, and team retention across 2–3 dedicated client accounts.",
      "Lead weekly client review calls covering volume trends, root-cause ticket reductions, and staffing plans.",
      "Coach Shift Supervisors and frontline specialists to keep morale, attendance, and accuracy strong.",
      "Coordinate 14-day onboarding sprints whenever existing clients expand seats or launch new workflows.",
    ],
    requirements: [
      "4+ years leading international BPO operations, customer experience teams, or managed service desks.",
      "Practical command of staffing schedules, QA calibration, and executive client communication.",
      "Strong leadership presence presenting clear metrics and action plans to UK/US founders and directors.",
    ],
    benefits: [
      "Competitive leadership salary + quarterly client-retention and quality bonuses",
      "Comprehensive medical package and paid annual leave",
      "Direct seat with executive leadership shaping Aura Connect's growth",
    ],
    screeningQuestions: [
      "What is the largest international support or back-office team you have directly managed?",
      "Share an example of how you improved CSAT or cleared a backlog for a client account.",
    ],
    postedAt: "2026-12-04",
  },
  {
    id: "job-08",
    slug: "workforce-management-real-time-analyst",
    number: "08",
    title: "Back-Office & KYC Operations Analyst",
    department: "Back-Office Ops",
    hub: "On-Site Delivery Center",
    workModel: "On-Site",
    shift: "Day Shift",
    experienceBand: "1–3 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive Salary + Accuracy Bonus & Benefits",
    status: "published",
    summary:
      "Execute KYC/KYB document verification, catalog QA, and billing reconciliation inside clean-desk compliance zones.",
    overview:
      "Operating inside our access-controlled delivery floor, you will review customer onboarding documents, verify business records, audit e-commerce or fintech data queues, and maintain 98%+ reviewed accuracy.",
    responsibilities: [
      "Verify identity documents, company filings, and onboarding forms accurately against client checklists.",
      "Flag unusual cases cleanly with concise written notes for senior reviewers or client compliance leads.",
      "Maintain spotless audit trails inside locked workstations with strict clean-desk discipline.",
      "Hit daily queue turnaround targets while keeping error rates minimal.",
    ],
    requirements: [
      "1–3 years in KYC/KYB verification, back-office data operations, billing audits, or catalog QA.",
      "Sharp eye for detail, strong written English, and comfort working with spreadsheets and CRM portals.",
      "Full commitment to data privacy, clean-desk policies, and confidential client handling.",
    ],
    benefits: [
      "Competitive base salary plus monthly accuracy incentives",
      "Medical coverage and structured daytime UK/GMT shift schedule",
      "Clear progression into Senior Quality Auditor or Back-Office Lead",
    ],
    screeningQuestions: [
      "Briefly describe your experience with document verification, data auditing, or back-office workflows.",
      "Are you comfortable working on-site inside a strict clean-desk office environment?",
    ],
    postedAt: "2026-12-03",
  },
  {
    id: "job-09",
    slug: "technical-helpdesk-escalation-specialist",
    number: "09",
    title: "Workforce Management (WFM) & Scheduling Analyst",
    department: "Operations Leadership",
    hub: "Global Remote",
    workModel: "Remote",
    shift: "Rotational Shift",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive Salary + Performance Bonus",
    status: "published",
    summary:
      "Forecast contact volumes across voice and chat, build balanced multi-timezone shift rosters, and track intraday adherence.",
    overview:
      "Our WFM Analyst keeps client queues smoothly staffed without overworking agents or missing peak windows. Working remotely with Operations Leads, you build Erlang-C staffing models, monitor intraday traffic, and keep attendance and occupancy balanced.",
    responsibilities: [
      "Build 30/60/90-day contact volume forecasts and Erlang-C shift rosters per client account.",
      "Track live intraday schedule adherence, queue wait times, and seasonal traffic curves.",
      "Coordinate shift coverage adjustments during launches, promotions, and holiday peaks.",
      "Publish clean weekly staffing and utilization summaries for Operations Leadership.",
    ],
    requirements: [
      "2–4 years in contact-center WFM forecasting, scheduling, or real-time operations analysis.",
      "Strong spreadsheet modeling skills (Excel/Google Sheets) and practical Erlang-C familiarity.",
      "Reliable fiber internet, quiet home workspace, and overlap across UK/US business hours.",
    ],
    benefits: [
      "Full remote flexibility with workstation and internet support",
      "Health coverage allowance and generous paid time off",
      "Performance bonus tied to schedule stability and forecast accuracy",
    ],
    screeningQuestions: [
      "How do you adjust intraday staffing when a client's chat or voice volume jumps 30% above forecast?",
      "Which international timezones can you overlap comfortably in a remote schedule?",
    ],
    postedAt: "2026-12-02",
  },
];
