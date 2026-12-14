import type { IndustryMetricJson, IndustryWorkflowJson } from "../schema";

export interface IndustryRecord {
  id: string;
  slug: string;
  number: string;
  title: string;
  tagline: string;
  heroHeadline: string;
  overview: string;
  complianceStandards: string[];
  keyMetrics: IndustryMetricJson[];
  workflows: IndustryWorkflowJson[];
  recommendedServices: string[];
  deploymentWindow: string;
  dotColor?: string;
  sortOrder?: number;
  published?: boolean;
}

export const DEFAULT_INDUSTRIES: IndustryRecord[] = [
  {
    id: "ind-01",
    slug: "fintech",
    number: "01",
    title: "Fintech & Banking",
    tagline: "PCI-DSS compliant dispute arbitration, KYB/KYC due diligence & VIP care.",
    heroHeadline: "High-trust financial operations built for zero-defect compliance.",
    overview:
      "Regulated financial companies cannot risk generic call scripts or careless data handling. Aura builds dedicated, clean-desk operations teams trained in card disputes, fraud alerts, KYB onboarding, and multi-currency reconciliation across EMEA, APAC, and North America.",
    complianceStandards: ["PCI-DSS Level 1", "SOC-2 Type II", "ISO 27001", "AML / KYC"],
    keyMetrics: [
      { value: "99.6%", label: "Compliance audit accuracy" },
      { value: "< 40s", label: "Fraud escalation response" },
      { value: "41%", label: "Operational overhead saved" },
    ],
    workflows: [
      {
        title: "KYB & KYC Onboarding Verification",
        detail:
          "Beneficial ownership audits, corporate registry cross-checks, sanctions screening triage, and document remediation outreach.",
        slaTarget: "< 4h Turnaround",
      },
      {
        title: "Chargeback & Dispute Arbitration",
        detail:
          "End-to-end evidence package assembly, card-network representment workflows, and provisional credit customer care.",
        slaTarget: "99.2% Accuracy",
      },
      {
        title: "Real-Time Fraud Alert Triage",
        detail:
          "24/7 outbound/inbound cardholder verification, account lock-unlock workflows, and suspicious activity escalation.",
        slaTarget: "< 40s Triage",
      },
      {
        title: "Treasury & Payment Reconciliation",
        detail:
          "Settlement exception handling, merchant payout support, and cross-border gateway error resolution.",
        slaTarget: "Same-Day Close",
      },
    ],
    recommendedServices: ["back-office-operations", "finance-operations", "customer-experience"],
    deploymentWindow: "14–18 Days",
    dotColor: "#17ACBA",
    sortOrder: 1,
    published: true,
  },
  {
    id: "ind-02",
    slug: "healthcare",
    number: "02",
    title: "Healthcare & MedTech",
    tagline: "HIPAA-aligned patient coordination, prior authorizations & claims support.",
    heroHeadline: "Compassionate patient operations inside HIPAA-governed environments.",
    overview:
      "Digital health platforms, clinics, and telehealth networks rely on empathetic specialists who understand medical urgency and strict patient privacy. Aura trains dedicated care coordinators on scheduling systems, insurance eligibility verification, and compliant intake workflows.",
    complianceStandards: ["HIPAA", "HITECH", "SOC-2 Type II", "ISO 27001"],
    keyMetrics: [
      { value: "99.4%", label: "HIPAA QA calibration score" },
      { value: "68%", label: "Faster patient intake cycle" },
      { value: "24/7", label: "Clinical triage desk availability" },
    ],
    workflows: [
      {
        title: "Patient Intake & Appointment Scheduling",
        detail:
          "Warm multilingual patient registration, EHR demographic updates, and provider calendar optimization to reduce no-shows.",
        slaTarget: "< 30s Answer",
      },
      {
        title: "Insurance Eligibility & Prior Authorization",
        detail:
          "Benefit verification before care visits, payer portal submissions, and denial documentation follow-ups.",
        slaTarget: "< 12h Verification",
      },
      {
        title: "Claims & Billing Concierge",
        detail:
          "Clear explanation of benefits (EOB), patient statement support, and diagnostic coding mismatch escalation.",
        slaTarget: "98.5% CSAT",
      },
      {
        title: "Telehealth Technical Onboarding",
        detail:
          "Pre-visit video/audio troubleshooting for elderly patients and clinician portal support.",
        slaTarget: "89% FCR",
      },
    ],
    recommendedServices: ["customer-experience", "back-office-operations", "hr-business-support"],
    deploymentWindow: "14–21 Days",
    dotColor: "#E11D48",
    sortOrder: 2,
    published: true,
  },
  {
    id: "ind-03",
    slug: "ecommerce",
    number: "03",
    title: "E-Commerce & Retail",
    tagline: "Peak holiday elasticity, omnichannel returns & high-converting live chat.",
    heroHeadline: "Absorb 4x seasonal spikes without dropping response speed or CSAT.",
    overview:
      "Direct-to-consumer brands and online marketplaces face major ticket swings around product drops and Q4 holidays. Aura pairs dedicated core teams with pre-trained seasonal cohorts so response times stay fast all year.",
    complianceStandards: ["PCI-DSS Level 1", "GDPR", "SOC-2 Type II"],
    keyMetrics: [
      { value: "340%", label: "Verified peak surge absorbed" },
      { value: "98.4%", label: "Average omnichannel CSAT" },
      { value: "< 45s", label: "Live chat first response" },
    ],
    workflows: [
      {
        title: "WISMO & Fulfillment Exception Care",
        detail:
          "Proactive carrier delay outreach, split-shipment coordination, and VIP re-shipments that protect repeat purchase rate.",
        slaTarget: "< 45s Chat SLA",
      },
      {
        title: "Returns, Exchanges & Retention",
        detail:
          "Structured exchange-first resolution workflows converting refund requests into store credit or alternative SKUs.",
        slaTarget: "28% Retention Lift",
      },
      {
        title: "Marketplace Moderation & Catalog QA",
        detail:
          "Seller verification, product attribute cleanup, image compliance, and policy enforcement across large SKU catalogs.",
        slaTarget: "99.5% Accuracy",
      },
      {
        title: "Pre-Purchase Guided Selling",
        detail:
          "Sizing advice, bundle recommendations, and cart-abandonment recovery inside live storefront chat.",
        slaTarget: "+19% AOV Impact",
      },
    ],
    recommendedServices: ["customer-experience", "back-office-operations", "digital-creative"],
    deploymentWindow: "10–14 Days",
    dotColor: "#2563EB",
    sortOrder: 3,
    published: true,
  },
  {
    id: "ind-04",
    slug: "saas",
    number: "04",
    title: "SaaS & Cloud Platforms",
    tagline: "Tier 1–3 ITIL technical helpdesks, API triage & onboarding engineering.",
    heroHeadline: "Technical support teams fluent in logs, APIs, and enterprise SLAs.",
    overview:
      "Modern B2B software companies need support specialists who go beyond basic FAQ scripts. Aura hires technically fluent engineers across Singapore, Manila, London, and remote shifts to debug SSO issues, reproduce API edge cases, and protect customer retention.",
    complianceStandards: ["ISO 27001", "SOC-2 Type II", "ITIL v4"],
    keyMetrics: [
      { value: "45s", label: "Critical incident triage time" },
      { value: "89%", label: "Tier-1/2 resolution rate" },
      { value: "99.9%", label: "Contractual uptime & SLA match" },
    ],
    workflows: [
      {
        title: "Tier 1–3 Technical Incident Triage",
        detail:
          "HTTP payload diagnostics, webhook replay troubleshooting, SAML/SSO debugging, and clean engineering escalation packets.",
        slaTarget: "< 45s P1 Response",
      },
      {
        title: "Customer Technical Onboarding",
        detail:
          "Workspace provisioning, CSV/API data import validation, permission setup, and initial admin enablement.",
        slaTarget: "50% Faster Go-Live",
      },
      {
        title: "Developer Community & SDK Support",
        detail:
          "Technical documentation accuracy checks, reproduction repositories, and rate-limit quota reviews.",
        slaTarget: "< 15m First Reply",
      },
      {
        title: "Outbound Expansion & Renewal Support",
        detail:
          "Proactive seat-utilization check-ins, renewal scheduling, and qualified expansion handoffs to Account Executives.",
        slaTarget: "+22% NRR Support",
      },
    ],
    recommendedServices: ["technical-support", "lead-generation", "customer-experience"],
    deploymentWindow: "14 Days",
    dotColor: "#7C3AED",
    sortOrder: 4,
    published: true,
  },
  {
    id: "ind-05",
    slug: "logistics",
    number: "05",
    title: "Logistics & Supply Chain",
    tagline: "24/7 freight dispatch, customs paperwork audits & fleet exception care.",
    heroHeadline: "Keep freight moving across 24/7 global ports and regional timezones.",
    overview:
      "Supply chains never stop at 5:00 PM. When customs holds, weather delays, or route issues strike overnight, Aura dispatch teams coordinate drivers, carriers, warehouses, and enterprise shippers across global shifts.",
    complianceStandards: ["SOC-2 Type II", "ISO 27001", "24/7 Redundant Hubs"],
    keyMetrics: [
      { value: "55%", label: "Faster exception notification" },
      { value: "24/7/365", label: "Dispatch & carrier bridge" },
      { value: "99.3%", label: "Waybill & manifest accuracy" },
    ],
    workflows: [
      {
        title: "Real-Time Exception & Reroute Dispatch",
        detail:
          "Live tracking escalation when shipments stall, coordinating alternate carriers and updating customer portals.",
        slaTarget: "< 5m Dispatch",
      },
      {
        title: "Bill of Lading & Customs Verification",
        detail:
          "Pre-clearance document checks, HS code validation, commercial invoice reconciliation, and missing-field outreach.",
        slaTarget: "99.3% Accuracy",
      },
      {
        title: "Carrier Onboarding & Rate Audits",
        detail:
          "Driver compliance packet validation, insurance certificate tracking, and freight invoice discrepancy triage.",
        slaTarget: "Same-Day Audit",
      },
    ],
    recommendedServices: ["back-office-operations", "customer-experience", "finance-operations"],
    deploymentWindow: "12–16 Days",
    dotColor: "#D97706",
    sortOrder: 5,
    published: true,
  },
  {
    id: "ind-06",
    slug: "travel",
    number: "06",
    title: "Travel & Hospitality",
    tagline: "Multilingual concierge, rapid storm rebooking & loyalty tier care.",
    heroHeadline: "Calm, rapid traveler care when schedules disrupt overnight.",
    overview:
      "Airlines, mobility platforms, and global hospitality operators are judged hardest during irregular operations. Aura staffs multilingual reservation specialists trained in rapid itinerary re-routing, voucher issuance, and high-touch loyalty member recovery.",
    complianceStandards: ["PCI-DSS Level 1", "GDPR", "24/7 Multilingual"],
    keyMetrics: [
      { value: "< 30s", label: "Average storm hold time" },
      { value: "12+", label: "Supported traveler languages" },
      { value: "97.9%", label: "Disruption recovery CSAT" },
    ],
    workflows: [
      {
        title: "Irregular Operations (IROPS) Rebooking",
        detail:
          "High-volume itinerary modification, hotel/transport voucher coordination, and proactive traveler SMS/voice updates.",
        slaTarget: "< 30s Hold Time",
      },
      {
        title: "Loyalty & VIP Concierge Desks",
        detail:
          "Dedicated elite-tier reservations, points redemption assistance, and partner airline/hotel coordination.",
        slaTarget: "98.6% CSAT",
      },
      {
        title: "Supplier Settlement & Refund Audits",
        detail:
          "No-show penalty reconciliation, OTA commission verification, and duplicate booking cleanup.",
        slaTarget: "24h Resolution",
      },
    ],
    recommendedServices: ["customer-experience", "finance-operations", "technical-support"],
    deploymentWindow: "14 Days",
    dotColor: "#0891B2",
    sortOrder: 6,
    published: true,
  },
];
