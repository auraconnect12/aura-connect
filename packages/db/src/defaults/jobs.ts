export type JobDepartment =
  | "Customer Experience"
  | "Technical Support"
  | "Quality Assurance"
  | "Sales & SDR"
  | "Back-Office Ops"
  | "Operations Leadership";

export type JobHub = "New York" | "London" | "Singapore" | "Manila" | "Remote";
export type WorkModel = "On-Site" | "Hybrid" | "Remote";
export type ShiftSchedule =
  | "Day Shift"
  | "Rotational Shift"
  | "24/7 Follow-the-Sun";
export type JobStatus = "published" | "paused" | "closed";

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
  employmentType: "Full-Time" | "Contract";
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
    title: "Senior Customer Experience Specialist (Bilingual EMEA)",
    department: "Customer Experience",
    hub: "London",
    workModel: "Hybrid",
    shift: "Rotational Shift",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "£32,000 – £38,000 / yr + KPI bonus",
    status: "published",
    summary:
      "Own high-priority omnichannel voice, live chat, and executive email queues for regulated fintech and retail brands.",
    overview:
      "As a Senior Customer Experience Specialist in our London EMEA hub, you work inside a dedicated client team rather than a crowded shared queue. You resolve complex customer escalations on first contact, keep clear documentation, and partner with your Team Lead to refine playbooks.",
    responsibilities: [
      "Deliver empathetic, high-accuracy omnichannel support across voice, live chat, and email with a 98%+ CSAT target.",
      "Resolve escalated billing, account verification, and service-recovery inquiries within strict SLA windows.",
      "Maintain clean CRM interaction logs, root-cause categorization tags, and shift handover briefs.",
      "Mentor newly certified specialists during post-Academy nesting weeks.",
    ],
    requirements: [
      "2–4 years of frontline customer operations or VIP account support experience in B2B or regulated B2C.",
      "C2-level written and spoken fluency in English, plus working proficiency in German, French, or Spanish.",
      "Track record of meeting First-Contact Resolution (FCR) and Quality Assurance targets without scripted rigidity.",
      "Eligible to work on-site in Central London 3 days per week under our hybrid team schedule.",
    ],
    benefits: [
      "Private medical and dental coverage from day one",
      "Monthly commuter allowance and hybrid ergonomics stipend",
      "Quarterly CSAT & quality calibration performance incentives",
      "Structured career progression into QA Coach or Operations Team Lead",
    ],
    screeningQuestions: [
      "Which languages (besides English) can you handle in live written and spoken customer interactions?",
      "Notice period or earliest available start date?",
    ],
    postedAt: "2026-12-08",
  },
  {
    id: "job-02",
    slug: "tier-2-technical-support-engineer-api-cloud",
    number: "02",
    title: "Tier-2 Technical Support Engineer (API & Cloud)",
    department: "Technical Support",
    hub: "Singapore",
    workModel: "Hybrid",
    shift: "24/7 Follow-the-Sun",
    experienceBand: "3–5 Years",
    employmentType: "Full-Time",
    compensationRange: "SGD 6,000 – 7,800 / mo + shift differential",
    status: "published",
    summary:
      "Triage webhook failures, REST API edge cases, and cloud platform incidents for enterprise SaaS partners.",
    overview:
      "Our Singapore APAC Technical Center bridges frontline customer teams and partner product engineering. You will reproduce customer-reported bugs, inspect JSON payloads and HTTP logs, author actionable escalation tickets, and uphold sub-45-second critical incident triage.",
    responsibilities: [
      "Investigate Tier-2 technical tickets involving REST/GraphQL webhooks, OAuth/SSO flows, and SDK integrations.",
      "Reproduce reported defects in sandbox environments and capture clean diagnostic payloads before engineering escalation.",
      "Collaborate across Singapore, London, and New York teams to pass clean follow-the-sun incident handovers.",
      "Write internal runbooks and customer-facing troubleshooting guides that reduce repeat ticket volume.",
    ],
    requirements: [
      "3–5 years in Tier-2/3 technical support, solutions engineering, or production application support.",
      "Strong fluency reading HTTP traces, JSON/XML payloads, SQL queries, and browser network logs.",
      "Familiarity with ITIL incident severity classification and post-incident documentation.",
      "Comfort working a rotating follow-the-sun schedule with compensated shift differentials.",
    ],
    benefits: [
      "20% off-hours shift differential on evening/night rotations",
      "Comprehensive health insurance + annual technical certification budget",
      "Workspace wellness stipend and Singapore CBD hub access",
      "Clear track into Principal Escalation Architect",
    ],
    screeningQuestions: [
      "Briefly describe a production API or SSO issue you diagnosed end-to-end and how you isolated the root cause.",
      "Are you comfortable supporting rotating 24/7 follow-the-sun shifts?",
    ],
    postedAt: "2026-12-09",
  },
  {
    id: "job-03",
    slug: "qa-training-calibration-coach",
    number: "03",
    title: "Quality Assurance & Training Calibration Coach",
    department: "Quality Assurance",
    hub: "Manila",
    workModel: "On-Site",
    shift: "Rotational Shift",
    experienceBand: "3–6 Years",
    employmentType: "Full-Time",
    compensationRange: "PHP 75,000 – 95,000 / mo + allowances",
    status: "published",
    summary:
      "Lead Aura Academy onboarding cohorts, run weekly QA scorecard reviews, and coach dedicated teams toward 99%+ accuracy.",
    overview:
      "Quality at Aura is audited, never guessed. As a QA & Training Calibration Coach in Manila, you guide new specialists through our 3-stage Aura Academy certification and run weekly calibration sessions alongside client stakeholders so CSAT and compliance remain airtight.",
    responsibilities: [
      "Audit customer interactions weekly against client-specific QA rubrics across voice, chat, and back-office workflows.",
      "Facilitate weekly calibration sessions with client operations directors to align scoring standards.",
      "Deliver Aura Academy Stage 1 (SOP Immersion) and Stage 2 (Sandbox Certification) workshops.",
      "Identify recurring friction points in client workflows and recommend macro or knowledge-base fixes.",
    ],
    requirements: [
      "3–6 years in BPO Quality Assurance, Training Facilitation, or Operations Coaching.",
      "Demonstrated ability to design QA calibration rubrics and conduct constructive 1-on-1 agent coaching.",
      "Strong analytical command of CSAT, FCR, AHT, and defect-rate correlation reporting.",
      "Available to work on-site at our Bonifacio Global City hub.",
    ],
    benefits: [
      "Day-one HMO coverage for employee plus two dependents",
      "Paid Academy leadership workshops and external QA certifications",
      "Monthly rice, transport, and performance allowance tiers",
      "Direct promotion pathway to Quality Operations Manager",
    ],
    screeningQuestions: [
      "How do you handle QA score disagreements between internal supervisors and client reviewers during calibration?",
      "How many agents have you coached or certified in a prior cohort?",
    ],
    postedAt: "2026-12-07",
  },
  {
    id: "job-04",
    slug: "enterprise-outbound-sdr-associate",
    number: "04",
    title: "Enterprise Outbound SDR Associate",
    department: "Sales & SDR",
    hub: "New York",
    workModel: "Hybrid",
    shift: "Day Shift",
    experienceBand: "1–3 Years",
    employmentType: "Full-Time",
    compensationRange: "$60,000 base + uncapped qualified pipeline bonus",
    status: "published",
    summary:
      "Research target enterprise accounts, run multi-touch outbound outreach, and book vetted discovery briefings.",
    overview:
      "Join our New York revenue operations team supporting fast-growing SaaS and fintech clients. Unlike high-volume dial rooms, Aura SDR teams emphasize clean account research, personalized outreach sequences, and clear qualification before handing meetings to client Account Executives.",
    responsibilities: [
      "Execute daily outbound prospecting via phone, email, and executive outreach for assigned client territories.",
      "Conduct account research across target verticals to tailor outreach around verified operational pain points.",
      "Qualify inbound and outbound prospects strictly against client pipeline criteria and log clean CRM notes.",
      "Partner weekly with Team Leads to refine outreach messaging and objection-handling playbooks.",
    ],
    requirements: [
      "1–3 years in B2B sales development, lead qualification, or consultative outbound calling.",
      "Sharp executive communication skills in written outreach and live discovery calls.",
      "Disciplined pipeline hygiene and comfort hitting weekly qualified-meeting milestones.",
      "Hybrid attendance at One World Trade Center HQ (Tue–Thu).",
    ],
    benefits: [
      "Competitive base salary plus transparent uncapped meeting commission",
      "Full medical, vision, dental, and 401(k) match",
      "Commuter transit benefits and HQ catered lunches",
      "Mentorship from senior North American revenue directors",
    ],
    screeningQuestions: [
      "What was your average monthly qualified-meeting attainment in your most recent SDR or sales role?",
      "Are you able to commute to our Lower Manhattan office 3 days per week?",
    ],
    postedAt: "2026-12-06",
  },
  {
    id: "job-05",
    slug: "kyc-fraud-compliance-operations-analyst",
    number: "05",
    title: "KYC & Fraud Compliance Operations Analyst",
    department: "Back-Office Ops",
    hub: "London",
    workModel: "On-Site",
    shift: "Day Shift",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "£36,000 – £44,000 / yr + benefits",
    status: "published",
    summary:
      "Execute enhanced due diligence (EDD), merchant underwriting reviews, and transaction anomaly checks inside clean-desk compliance zones.",
    overview:
      "Operating within our ISO 27001 and PCI-DSS governed London facility, you will review complex onboarding dossiers, verify corporate ownership documentation, flag sanctions/PEP hits, and protect our fintech clients with 99.6%+ audit accuracy.",
    responsibilities: [
      "Review KYB/KYC identity documentation, beneficial ownership filings, and risk alerts against compliance checklists.",
      "Escalate suspicious transaction patterns and draft concise preliminary case summaries for partner MLRO teams.",
      "Maintain zero-defect audit logs inside restricted clean-desk operations environments.",
      "Meet daily case throughput SLAs without compromising false-positive/false-negative precision.",
    ],
    requirements: [
      "2–4 years in KYC/AML verification, fraud operations, chargeback representment, or banking compliance.",
      "Working knowledge of UK/EU AMLD frameworks, sanctions screening, or corporate registry verification.",
      "Uncompromising integrity regarding data privacy, clean-desk policies, and endpoint governance.",
      "Right to work in the UK and availability for full-time on-site operations.",
    ],
    benefits: [
      "ACAMS / ICA compliance certification sponsorship",
      "Private healthcare, pension contribution, and 25 days annual leave",
      "Access-controlled Bishopsgate financial hub workspace",
      "Clear progression to Compliance Operations Team Lead",
    ],
    screeningQuestions: [
      "Describe your experience with KYB/KYC document verification or sanctions screening workflows.",
      "Are you comfortable working inside a strict clean-desk, device-restricted compliance center?",
    ],
    postedAt: "2026-12-05",
  },
  {
    id: "job-06",
    slug: "24-7-omnichannel-customer-care-representative",
    number: "06",
    title: "24/7 Omnichannel Customer Care Representative",
    department: "Customer Experience",
    hub: "Manila",
    workModel: "On-Site",
    shift: "24/7 Follow-the-Sun",
    experienceBand: "1–2 Years",
    employmentType: "Full-Time",
    compensationRange: "PHP 34,000 – 44,000 / mo + night differential",
    status: "published",
    summary:
      "Support global e-commerce and SaaS customers across live chat, email, and voice with paid Aura Academy training.",
    overview:
      "Ideal for detail-oriented communicators who want stability, fair KPIs, and a real career path. Every new specialist joins our paid 3-week Aura Academy training cohort in BGC Manila before joining a dedicated client team.",
    responsibilities: [
      "Assist international customers across order fulfillment, account billing, and subscription inquiries via chat, email, and voice.",
      "Hit sub-60-second live chat response benchmarks with clear, natural written English.",
      "Follow documented SOP workflows accurately and flag emerging customer trends to Team Leads.",
      "Complete weekly coaching huddles and maintain consistent schedule adherence.",
    ],
    requirements: [
      "At least 1 year of international voice, live chat, or email BPO customer service experience.",
      "Strong written English grammar, typing speed of 45+ WPM, and calm problem-solving demeanor.",
      "Willingness to work on-site in BGC Manila on a shifting 24/7 schedule.",
    ],
    benefits: [
      "Paid 3-week Aura Academy onboarding from day one",
      "HMO coverage plus dependent allowance + 15% night differential",
      "Shuttle service / transport allowance and modern pantry access",
      "Eligible for Senior SME promotion after 6 months of SLA consistency",
    ],
    screeningQuestions: [
      "Which channels (Voice, Live Chat, Email) have you supported professionally, and which is your strongest?",
      "Can you commute reliably to Bonifacio Global City across rotational shifts?",
    ],
    postedAt: "2026-12-09",
  },
  {
    id: "job-07",
    slug: "operations-pod-lead-high-growth-accounts",
    number: "07",
    title: "Operations Team Lead — High-Growth Accounts",
    department: "Operations Leadership",
    hub: "New York",
    workModel: "Hybrid",
    shift: "Day Shift",
    experienceBand: "5+ Years",
    employmentType: "Full-Time",
    compensationRange: "$105,000 – $125,000 / yr + executive bonus",
    status: "published",
    summary:
      "Direct multi-timezone delivery teams (15–50 FTE), lead weekly client business reviews, and uphold contractual SLAs.",
    overview:
      "Operations Team Leads are the single point of accountability for Aura's enterprise clients. Partnering with delivery floors in Manila, London, and Singapore, you translate client forecasts into staffing plans, protect QA standards, and run Weekly Business Reviews (WBRs).",
    responsibilities: [
      "Own end-to-end SLA adherence, CSAT trajectory, and retention for a portfolio of 2–3 enterprise BPO accounts.",
      "Lead weekly executive business reviews covering volume trends, root-cause ticket reductions, and staffing roadmaps.",
      "Manage onshore and offshore Shift Supervisors and QA Coaches across overlapping global timezones.",
      "Orchestrate 14-day rapid ramp-ups whenever existing partners expand headcount or add new support channels.",
    ],
    requirements: [
      "5+ years leading multi-site BPO operations, vendor management, or enterprise customer experience teams.",
      "Proven command of workforce staffing models, Erlang-C capacity planning, and QA governance.",
      "Executive presence when presenting SLA telemetry and action plans to VP/C-suite client stakeholders.",
    ],
    benefits: [
      "Executive medical/dental package, 401(k) match, and quarterly SLA bonus",
      "Annual global hub travel budget for on-site team calibration",
      "Flexible hybrid schedule based out of our New York HQ",
    ],
    screeningQuestions: [
      "What is the largest cross-regional operations team (headcount & locations) you have directly managed?",
      "Share an example of turning around an underperforming SLA metric within 30 days.",
    ],
    postedAt: "2026-12-04",
  },
  {
    id: "job-08",
    slug: "workforce-management-real-time-analyst",
    number: "08",
    title: "Workforce Management (WFM) & Real-Time Analyst",
    department: "Operations Leadership",
    hub: "Remote",
    workModel: "Remote",
    shift: "Rotational Shift",
    experienceBand: "3–5 Years",
    employmentType: "Full-Time",
    compensationRange: "$55,000 – $72,000 / yr (USD equivalent)",
    status: "published",
    summary:
      "Forecast interval volumes across voice and chat, optimize multi-hub shift rosters, and manage real-time adherence.",
    overview:
      "Our WFM desk keeps follow-the-sun operations balanced without overstaffing or SLA breaches. Working remotely alongside hub supervisors, you build interval forecasts, adjust intraday queues during surge events, and surface shrinkage/occupancy telemetry.",
    responsibilities: [
      "Build rolling 30/60/90-day contact volume forecasts and Erlang-C staffing models per client queue.",
      "Monitor live intraday occupancy, adherence, and ASA across all four global hubs.",
      "Coordinate cross-hub surge coverage during product launches, seasonal peaks, and unexpected spikes.",
      "Publish clean daily and weekly WFM accuracy scorecards for Operations Directors.",
    ],
    requirements: [
      "3–5 years of WFM forecasting, scheduling, or real-time command center analysis in multi-channel BPO.",
      "Expert spreadsheet modeling skills (advanced lookup/array formulas, regression/seasonality adjustments).",
      "Reliable high-speed fiber internet, quiet dedicated home office, and overlap flexibility across US/EU hours.",
    ],
    benefits: [
      "100% remote flexibility with home-office hardware stipend",
      "Local health insurance reimbursement and 22 days paid time off",
      "Performance bonus tied to forecast accuracy and SLA stability",
    ],
    screeningQuestions: [
      "How do you handle a sudden +40% intraday volume spike when scheduled shrinkage is already at baseline?",
      "Which timezones can you overlap smoothly during a rotational WFM schedule?",
    ],
    postedAt: "2026-12-03",
  },
  {
    id: "job-09",
    slug: "technical-helpdesk-escalation-specialist",
    number: "09",
    title: "Technical Helpdesk Escalation Specialist",
    department: "Technical Support",
    hub: "Remote",
    workModel: "Remote",
    shift: "24/7 Follow-the-Sun",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "$48,000 – $62,000 / yr (USD equivalent)",
    status: "published",
    summary:
      "Provide remote Tier-1.5/2 desktop, SaaS workspace, and SSO/access troubleshooting for distributed enterprise users.",
    overview:
      "Join our remote technical desk delivering calm, thorough IT helpdesk support to employees and B2B admins worldwide. You resolve identity provisioning, MFA resets, endpoint configuration, and SaaS permissions with clarity and zero jargon.",
    responsibilities: [
      "Troubleshoot macOS, Windows, SSO/SAML, MFA, and enterprise SaaS provisioning incidents.",
      "Escalate complex infrastructure defects to Tier-3 partner engineers with complete replication steps.",
      "Achieve 88%+ first-contact resolution and maintain crisp diagnostic notes per ITIL standards.",
    ],
    requirements: [
      "2–4 years in remote IT helpdesk, technical support, or identity/access administration.",
      "Strong troubleshooting foundation across Windows/macOS networking, DNS, SSO/SAML, and IAM concepts.",
      "Dedicated quiet workspace with redundant power/internet for live customer voice/video troubleshooting.",
    ],
    benefits: [
      "Company-provisioned workstation and remote fiber internet allowance",
      "Compensated 24/7 shift differential + annual training credit",
      "Advancement path toward Tier-2 Engineering or Technical Team Lead",
    ],
    screeningQuestions: [
      "Walk us through how you diagnose a user who fails SSO login after a password reset.",
      "Confirm your remote workspace setup and internet backup readiness.",
    ],
    postedAt: "2026-12-02",
  },
];
