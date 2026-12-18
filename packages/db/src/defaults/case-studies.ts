import type { CaseStudyMetricJson } from "../schema";

export interface CaseStudyItemRecord {
  id: string;
  slug: string;
  number: string;
  company: string;
  industry: string;
  practice: string;
  title: string;
  summary: string;
  headlineStat: string;
  headlineLabel: string;
  deploymentTime: string;
  podSize: string;
  challenge: string;
  solutionArchitecture: string;
  beforeAfterMetrics: CaseStudyMetricJson[];
  quote: string;
  author: string;
  role: string;
  sortOrder?: number;
  published?: boolean;
}

export const DEFAULT_CASE_STUDIES: CaseStudyItemRecord[] = [
  {
    id: "cs-01",
    slug: "paypulse-fraud-dispute-scale",
    number: "01",
    company: "Northbridge Payments",
    industry: "Fintech & Banking",
    practice: "Back-Office Operations",
    title: "Launching a 14-specialist KYB & dispute operations team in 14 days.",
    summary:
      "Cleared a two-week merchant onboarding backlog and lifted first-contact dispute resolution to 88% inside an access-controlled compliance floor.",
    headlineStat: "88%",
    headlineLabel: "First-Contact Resolution",
    deploymentTime: "14 Days",
    podSize: "14 FTE Dedicated Team",
    challenge:
      "Rapid international merchant sign-ups pushed Northbridge's KYB verification and card dispute queues past 10 business days every weekend. Ad-hoc contractors lacked payment-network familiarity, creating avoidable rework and frustrated merchants.",
    solutionArchitecture:
      "Aura Connect built a dedicated clean-desk team pairing document verification analysts with card-dispute specialists operating directly inside Northbridge's compliance portal. Every specialist completed two weeks of guided case drills and QA review before handling live accounts.",
    beforeAfterMetrics: [
      { metric: "First-Contact Resolution", before: "69%", after: "88%", delta: "+19 pts" },
      { metric: "Weekend Dispute Backlog", before: "940+ cases", after: "< 25 open", delta: "-97%" },
      { metric: "KYB Review Turnaround", before: "10 days", after: "Same day", delta: "90% faster" },
      { metric: "Cost per Resolved Case", before: "$14.50", after: "$7.90", delta: "-45% cost" },
    ],
    quote:
      "Aura built our 14-person KYB and disputes team in two weeks flat. Our merchant approval times dropped from ten days to same-day without sacrificing accuracy.",
    author: "Hannah Whitfield",
    role: "Head of Risk Operations, Northbridge Payments",
    sortOrder: 1,
    published: true,
  },
  {
    id: "cs-02",
    slug: "aerocloud-tier2-incident-triage",
    number: "02",
    company: "MetricGrid Software",
    industry: "SaaS & Cloud Platforms",
    practice: "Technical Support",
    title: "Cutting Tier-2 SaaS technical triage time from 35 minutes to under 3 minutes.",
    summary:
      "Built an 8-engineer technical helpdesk across overlapping global shifts to resolve SSO, API, and webhook tickets before they interrupt core developers.",
    headlineStat: "< 3 min",
    headlineLabel: "Median Urgent Triage",
    deploymentTime: "16 Days",
    podSize: "8 FTE Technical Engineers",
    challenge:
      "MetricGrid's product engineers were losing more than 25 hours a week investigating customer SSO setups, webhook retries, and CSV import errors—slowing product sprints and delaying replies for international B2B accounts.",
    solutionArchitecture:
      "Aura Connect recruited computer-science and IT support engineers aligned to overlapping global shifts. Working directly inside MetricGrid's ticketing and log tools, the team reproduces customer issues cleanly and resolves 84% of technical tickets without escalating to R&D.",
    beforeAfterMetrics: [
      { metric: "Urgent Ticket Triage", before: "35 mins", after: "2.8 mins", delta: "92% faster" },
      { metric: "Developer Escalations", before: "41% of tickets", after: "16% of tickets", delta: "-25 pts" },
      { metric: "Weekly QA Accuracy", before: "87.5%", after: "96.2%", delta: "+8.7 pts" },
      { metric: "Technical Customer CSAT", before: "84%", after: "94.5%", delta: "+10.5 pts" },
    ],
    quote:
      "Their technical support engineers slotted straight into our ticketing and log workflows. Our developers got over 25 hours a week back almost immediately.",
    author: "Tom Gallagher",
    role: "VP of Engineering, MetricGrid Software",
    sortOrder: 2,
    published: true,
  },
  {
    id: "cs-03",
    slug: "nordic-brands-peak-omnichannel",
    number: "03",
    company: "Harbour & Loom Retail",
    industry: "E-Commerce & Retail",
    practice: "Customer Experience",
    title: "Handling a 2.8x Q4 holiday order surge with sub-60-second live chat.",
    summary:
      "Paired a year-round 8-agent core team with 12 pre-trained seasonal specialists to keep chat fast and convert refund requests into exchanges.",
    headlineStat: "2.8x",
    headlineLabel: "Peak Volume Absorbed",
    deploymentTime: "10 Days Ramp",
    podSize: "8 Core + 12 Seasonal FTE",
    challenge:
      "Every Black Friday and December launch, Harbour & Loom saw nearly triple their usual ticket volume across international storefronts, causing 36-hour inbox delays and avoidable order cancellations.",
    solutionArchitecture:
      "Aura Connect combined a dedicated 8-agent core team—who protect brand voice and VIP customers year-round—with a pre-trained seasonal cohort that activates ahead of November promotions to handle order tracking, address updates, and returns.",
    beforeAfterMetrics: [
      { metric: "Peak Live Chat Wait Time", before: "11 mins", after: "44 secs", delta: "93% faster" },
      { metric: "Email Reply Turnaround", before: "36 hours", after: "2.5 hours", delta: "93% faster" },
      { metric: "Return-to-Exchange Rate", before: "14%", after: "31%", delta: "+17 pts" },
      { metric: "Holiday CSAT Score", before: "83%", after: "94.8%", delta: "+11.8 pts" },
    ],
    quote:
      "Q4 used to bury our internal inbox for weeks. Aura's core-plus-seasonal setup kept live chat under a minute through Black Friday while lifting our exchange retention.",
    author: "Claire Beaumont",
    role: "Customer Experience Director, Harbour & Loom",
    sortOrder: 3,
    published: true,
  },
  {
    id: "cs-04",
    slug: "telehealth-hipaa-patient-care",
    number: "04",
    company: "Alderbrook Care Network",
    industry: "Healthcare & MedTech",
    practice: "Customer Experience",
    title: "Cutting patient intake turnaround by 60% inside a privacy-first care desk.",
    summary:
      "Streamlined patient scheduling, insurance eligibility checks, and clinic follow-ups with 12 trained care coordinators working under strict HIPAA controls.",
    headlineStat: "60%",
    headlineLabel: "Faster Patient Intake",
    deploymentTime: "18 Days",
    podSize: "12 FTE Care Coordinators",
    challenge:
      "Adding new outpatient clinics stretched Alderbrook's local front-desk staff thin, delaying insurance benefit checks and leading to missed patient follow-ups before appointments.",
    solutionArchitecture:
      "Aura Connect deployed 12 trained care coordinators working inside Alderbrook's screen-only EHR virtual desktop with signed privacy agreements and weekly quality reviews—bringing intake wait times down while keeping patient empathy high.",
    beforeAfterMetrics: [
      { metric: "Weekly QA Review Score", before: "90.5%", after: "96.8%", delta: "+6.3 pts" },
      { metric: "Patient Intake Cycle", before: "32 mins", after: "13 mins", delta: "-60% time" },
      { metric: "Eligibility Rework Rate", before: "12.5%", after: "2.1%", delta: "-10.4 pts" },
      { metric: "Monthly Appointments Supported", before: "6,500", after: "15,000+", delta: "2.3x scale" },
    ],
    quote:
      "In patient care, warmth and privacy matter equally. Aura's coordinators feel like part of our clinic team and cut our intake backlog in less than a month.",
    author: "Dr. Imran Qureshi",
    role: "Operations Medical Director, Alderbrook Care",
    sortOrder: 4,
    published: true,
  },
];
