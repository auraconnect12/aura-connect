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
    company: "PayPulse Global",
    industry: "Fintech & Banking",
    practice: "Back-Office Operations",
    title: "Scaling a 45-agent PCI-compliant fraud and KYB team in 12 days.",
    summary:
      "Cleared a 19-day weekend dispute backlog and lifted first-contact resolution to 98.2% across our London and Manila delivery hubs.",
    headlineStat: "98.2%",
    headlineLabel: "First-Contact Resolution",
    deploymentTime: "12 Days",
    podSize: "45 FTE Dedicated Team",
    challenge:
      "Fast international card growth pushed PayPulse Global's dispute and merchant KYB queues far past SLA targets every weekend. Short-term contractors lacked card-network fluency, creating 19-day review waits and avoidable chargeback losses.",
    solutionArchitecture:
      "Aura launched a dedicated dual-hub operation splitting complex regulatory disputes in London EMEA with 24/7 document verification and alert triage in Manila. Every analyst passed a 12-day PCI-DSS and dispute-representment certification inside clean-desk workspaces before handling live accounts.",
    beforeAfterMetrics: [
      { metric: "First-Contact Resolution", before: "71.4%", after: "98.2%", delta: "+26.8 pts" },
      { metric: "Weekend Dispute Backlog", before: "4,200+ cases", after: "0 backlog", delta: "-100%" },
      { metric: "KYB Onboarding Turnaround", before: "19 days", after: "3.5 hours", delta: "99% faster" },
      { metric: "Cost per Resolved Case", before: "$14.80", after: "$8.70", delta: "-41% cost" },
    ],
    quote:
      "Aura trained and launched 45 dedicated fraud specialists in 12 days. First-contact resolution jumped to 98.2%, and our weekend dispute backlog disappeared completely.",
    author: "Elena Rostova",
    role: "VP of Customer Operations, PayPulse Global",
    sortOrder: 1,
    published: true,
  },
  {
    id: "cs-02",
    slug: "aerocloud-tier2-incident-triage",
    number: "02",
    company: "AeroCloud Systems",
    industry: "SaaS & Cloud Platforms",
    practice: "Technical Support",
    title: "Cutting Tier-2 cloud incident triage from 22 minutes to 45 seconds.",
    summary:
      "Built a 24/7 ITIL technical support team across Singapore and remote shifts to resolve SSO, API, and webhook issues before engineering escalations.",
    headlineStat: "45 sec",
    headlineLabel: "Median P1 Triage Time",
    deploymentTime: "14 Days",
    podSize: "18 FTE Technical Engineers",
    challenge:
      "AeroCloud's product engineers were losing over 30 hours every week diagnosing customer SSO configs, webhook retries, and API rate limits—slowing roadmap releases and putting enterprise 15-minute SLAs at risk.",
    solutionArchitecture:
      "Aura hired experienced Tier-2 support engineers based in Singapore with EU and US shift overlaps. Working directly inside AeroCloud's ticketing and log tools, the team reproduces edge cases thoroughly and resolves 91% of technical tickets without interrupting core engineering.",
    beforeAfterMetrics: [
      { metric: "Critical Incident Triage", before: "22 mins", after: "45 secs", delta: "96% faster" },
      { metric: "Engineering Escalation Volume", before: "44% of tickets", after: "9% of tickets", delta: "-35 pts" },
      { metric: "Contractual SLA Adherence", before: "91.8%", after: "99.9%", delta: "+8.1 pts" },
      { metric: "Tier-2 Customer CSAT", before: "86.0%", after: "97.8%", delta: "+11.8 pts" },
    ],
    quote:
      "Their Tier-2 support engineers plugged right into our ticketing and log workflows. Critical incident triage dropped from 22 minutes to 45 seconds flat.",
    author: "Marcus Vance",
    role: "Chief Technology Officer, AeroCloud Systems",
    sortOrder: 2,
    published: true,
  },
  {
    id: "cs-03",
    slug: "nordic-brands-peak-omnichannel",
    number: "03",
    company: "Nordic Brands Collective",
    industry: "E-Commerce & Retail",
    practice: "Customer Experience",
    title: "Absorbing a 340% Q4 holiday surge with zero SLA breaches.",
    summary:
      "Paired a year-round 12-agent core team with 30 pre-trained seasonal specialists to protect VIP buyers and chat speed during peak drops.",
    headlineStat: "340%",
    headlineLabel: "Peak Surge Absorbed",
    deploymentTime: "10 Days Ramp",
    podSize: "12 Core + 30 Seasonal FTE",
    challenge:
      "Every Black Friday and winter launch, Nordic Brands saw 4x order inquiry spikes across six European storefronts, creating 48-hour email delays and rising order cancellations.",
    solutionArchitecture:
      "Aura combined a dedicated 12-agent core team—who maintain brand playbooks and VIP retention year-round—with a cross-trained seasonal reserve cohort that ramps up in 10 days whenever order forecasts cross peak thresholds.",
    beforeAfterMetrics: [
      { metric: "Peak Live Chat Wait Time", before: "14 mins", after: "38 secs", delta: "95% faster" },
      { metric: "SLA Breaches in Q4 Peak", before: "312 breaches", after: "0 breaches", delta: "-100%" },
      { metric: "Return-to-Exchange Save Rate", before: "11%", after: "34%", delta: "+23 pts" },
      { metric: "Seasonal CSAT Score", before: "84.5%", after: "98.4%", delta: "+13.9 pts" },
    ],
    quote:
      "Peak holiday surges used to be our biggest operational headache. With Aura's core and seasonal support teams, we handled a 340% volume jump without a single missed SLA.",
    author: "Sarah Jenkins",
    role: "Head of Global Care, Nordic Brands Collective",
    sortOrder: 3,
    published: true,
  },
  {
    id: "cs-04",
    slug: "telehealth-hipaa-patient-care",
    number: "04",
    company: "TeleHealth Direct",
    industry: "Healthcare & MedTech",
    practice: "Customer Experience",
    title: "Holding 99.4% HIPAA QA compliance across 80,000+ monthly patient inquiries.",
    summary:
      "Streamlined patient intake, prior authorizations, and bilingual clinic scheduling inside a HIPAA-compliant patient care center.",
    headlineStat: "99.4%",
    headlineLabel: "Audited HIPAA QA Score",
    deploymentTime: "16 Days",
    podSize: "32 FTE Care Coordinators",
    challenge:
      "Rapid clinic expansion stretched TeleHealth Direct's internal coordinators thin, slowing prior authorization checks and causing avoidable appointment cancellations.",
    solutionArchitecture:
      "Aura built a HIPAA-governed patient care team with weekly joint QA reviews and isolated clean-desk workstations—cutting average patient intake time by 68% while maintaining strict privacy accuracy.",
    beforeAfterMetrics: [
      { metric: "Weekly QA Audit Score", before: "92.1%", after: "99.4%", delta: "+7.3 pts" },
      { metric: "Patient Intake Cycle", before: "38 mins", after: "12 mins", delta: "-68% time" },
      { metric: "Prior Auth Rework Rate", before: "14.2%", after: "1.4%", delta: "-12.8 pts" },
      { metric: "Monthly Capacity", before: "28K tickets", after: "80K+ tickets", delta: "2.8x scale" },
    ],
    quote:
      "In healthcare, empathy and strict HIPAA privacy are non-negotiable. Aura's care coordinators hold a 99.4% QA score across more than 80,000 patient inquiries a month.",
    author: "Dr. Julian Becker",
    role: "VP of Patient Experience, TeleHealth Direct",
    sortOrder: 4,
    published: true,
  },
];
