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
    tagline: "Clean-desk dispute support, KYB/KYC due diligence & billing care.",
    heroHeadline: "High-trust financial operations built for accuracy and privacy.",
    overview:
      "Regulated financial platforms cannot rely on generic scripts or loose data practices. Aura Connect builds dedicated clean-desk teams trained in card disputes, fraud alerts, KYB document verification, and multi-currency reconciliation across Americas, EMEA, and APAC hours.",
    complianceStandards: ["PCI-Safe Workflows", "ISO 27001-Aligned", "GDPR & CCPA Ready", "AML / KYC Ready"],
    keyMetrics: [
      { value: "96%+", label: "Weekly QA audit accuracy" },
      { value: "< 60s", label: "Priority fraud alert response" },
      { value: "45%", label: "Typical operating cost saved" },
    ],
    workflows: [
      {
        title: "KYB & KYC Onboarding Verification",
        detail:
          "Company ownership checks, corporate registry verification, watchlist screening triage, and polite document follow-up outreach.",
        slaTarget: "Same-Day Review",
      },
      {
        title: "Chargeback & Dispute Support",
        detail:
          "Structured evidence assembly, card-network representment preparation, and clear billing communication with cardholders.",
        slaTarget: "96%+ Accuracy",
      },
      {
        title: "Real-Time Fraud Alert Triage",
        detail:
          "24/7 inbound and outbound customer verification, card freeze workflows, and structured escalation to internal risk leads.",
        slaTarget: "< 60s Response",
      },
      {
        title: "Settlement & Payment Reconciliation",
        detail:
          "Payout exception checks, merchant billing support, and payment gateway discrepancy tracking inside your existing tools.",
        slaTarget: "Daily Close",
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
    heroHeadline: "Empathetic patient support inside privacy-first environments.",
    overview:
      "Digital health clinics, telehealth networks, and medical practices need calm, attentive coordinators who respect patient privacy. Aura trains dedicated care teams on scheduling platforms, insurance eligibility checks, and compliant intake workflows.",
    complianceStandards: ["HIPAA Workflows", "BAA Ready", "Clean-Desk Floor", "Role-Based Access"],
    keyMetrics: [
      { value: "96%+", label: "Weekly privacy QA score" },
      { value: "60%", label: "Faster patient intake cycle" },
      { value: "24/7", label: "Patient desk shift availability" },
    ],
    workflows: [
      {
        title: "Patient Intake & Appointment Scheduling",
        detail:
          "Warm patient registration, EHR demographic updates, and proactive appointment reminders that help clinics reduce no-shows.",
        slaTarget: "< 45s Answer",
      },
      {
        title: "Insurance Eligibility & Prior Authorization",
        detail:
          "Benefit verification ahead of clinic visits, payer portal submissions, and timely documentation follow-ups.",
        slaTarget: "Same-Day Check",
      },
      {
        title: "Claims & Patient Billing Support",
        detail:
          "Clear explanation of benefits (EOB), patient statement assistance, and structured coding query escalation to billing managers.",
        slaTarget: "94%+ CSAT",
      },
      {
        title: "Telehealth Technical Assistance",
        detail:
          "Patient-friendly video and audio troubleshooting before virtual consultations plus clinician portal support.",
        slaTarget: "85%+ FCR",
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
    tagline: "Peak holiday scaling, omnichannel returns & high-converting live chat.",
    heroHeadline: "Handle seasonal sales spikes without losing speed or brand warmth.",
    overview:
      "Online stores and marketplaces face sharp order swings around product drops, Black Friday, and winter holidays. Aura pairs year-round core teams with pre-trained seasonal cohorts so customers always receive quick, helpful replies.",
    complianceStandards: ["GDPR Ready", "PCI-Safe Billing", "Clean-Desk Floor"],
    keyMetrics: [
      { value: "2.8x", label: "Seasonal peak volume absorbed" },
      { value: "94%+", label: "Omnichannel CSAT benchmark" },
      { value: "< 60s", label: "Live chat first response" },
    ],
    workflows: [
      {
        title: "Order Tracking & Delivery Exceptions",
        detail:
          "Proactive carrier delay updates, split-shipment coordination, and quick re-shipments that protect repeat buyer trust.",
        slaTarget: "< 60s Live Chat",
      },
      {
        title: "Returns, Exchanges & Retention",
        detail:
          "Helpful exchange-first conversations that turn refund inquiries into store credit or alternative sizes naturally.",
        slaTarget: "+17% Exchanges",
      },
      {
        title: "Catalog QA & Marketplace Moderation",
        detail:
          "Seller verification, SKU attribute cleanup, image checks, and listing policy reviews across growing product catalogs.",
        slaTarget: "98%+ Accuracy",
      },
      {
        title: "Pre-Purchase Guided Chat",
        detail:
          "Sizing guidance, bundle suggestions, and checkout assistance directly inside your storefront live chat.",
        slaTarget: "+15% Cart Save",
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
    tagline: "Tier 1–2 technical helpdesks, API triage & customer onboarding.",
    heroHeadline: "Technical support teams fluent in logs, integrations, and SaaS workflows.",
    overview:
      "Growing B2B software companies need support engineers who look deeper than canned FAQ replies. Aura recruits technically fluent specialists across global timezones to debug SSO setups, inspect API errors, and protect engineering focus.",
    complianceStandards: ["ISO 27001-Aligned", "GDPR & CCPA Ready", "ITIL Workflows"],
    keyMetrics: [
      { value: "< 3m", label: "Urgent incident triage target" },
      { value: "84%", label: "Tier 1–2 resolution rate" },
      { value: "25+ hrs", label: "Weekly engineering time saved" },
    ],
    workflows: [
      {
        title: "Tier 1–2 Technical Ticket Triage",
        detail:
          "HTTP log inspection, webhook troubleshooting, SAML/SSO debugging, and structured bug reproduction notes for engineering.",
        slaTarget: "< 3m P1 Triage",
      },
      {
        title: "Customer Workspace Onboarding",
        detail:
          "Account provisioning, CSV/API data import checks, user permission setup, and friendly admin onboarding sessions.",
        slaTarget: "40% Faster Setup",
      },
      {
        title: "Developer & Integration Support",
        detail:
          "API documentation walkthroughs, sandbox error reproduction, and usage quota reviews for technical buyers.",
        slaTarget: "< 15m First Reply",
      },
      {
        title: "Renewal & Expansion Coordination",
        detail:
          "Proactive adoption check-ins, renewal reminders, and warm handoffs to Account Executives when usage grows.",
        slaTarget: "Steady Retention",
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
    tagline: "24/7 freight dispatch, customs paperwork audits & fleet coordination.",
    heroHeadline: "Keep shipments moving smoothly across overnight and international routes.",
    overview:
      "Freight never pauses at 5:00 PM. When customs holds, weather delays, or warehouse bottlenecks happen overnight, Aura dispatch coordinators work with drivers, carriers, and shippers across continuous shifts.",
    complianceStandards: ["ISO 27001-Aligned", "NDA Protected", "24/7 Shift Handovers"],
    keyMetrics: [
      { value: "50%", label: "Faster delay notifications" },
      { value: "24/7", label: "Dispatch & carrier coverage" },
      { value: "98%+", label: "Document audit accuracy" },
    ],
    workflows: [
      {
        title: "Real-Time Shipment Exception Dispatch",
        detail:
          "Prompt tracking escalation when loads stall, coordinating alternate carriers and updating customer portals clearly.",
        slaTarget: "< 10m Dispatch",
      },
      {
        title: "Bill of Lading & Customs Verification",
        detail:
          "Pre-clearance document reviews, HS code checks, commercial invoice matching, and quick missing-document outreach.",
        slaTarget: "98%+ Accuracy",
      },
      {
        title: "Carrier Onboarding & Freight Audits",
        detail:
          "Driver packet verification, insurance certificate tracking, and freight invoice discrepancy reconciliation.",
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
    tagline: "Reservation support, disruption rebooking & guest concierge care.",
    heroHeadline: "Calm, responsive traveler care whenever schedules change overnight.",
    overview:
      "Travel agencies, mobility apps, and hospitality groups are remembered most when plans go sideways. Aura staffs trained reservation specialists who handle itinerary changes, guest requests, and supplier coordination smoothly around the clock.",
    complianceStandards: ["PCI-Safe Billing", "GDPR & CCPA Ready", "24/7 Shift Coverage"],
    keyMetrics: [
      { value: "< 60s", label: "Priority rebooking answer" },
      { value: "24/7", label: "Global traveler coverage" },
      { value: "94%+", label: "Guest satisfaction benchmark" },
    ],
    workflows: [
      {
        title: "Disruption & Itinerary Rebooking",
        detail:
          "Fast flight and hotel itinerary adjustments, voucher coordination, and proactive SMS, chat, and voice traveler updates.",
        slaTarget: "< 60s Priority",
      },
      {
        title: "Guest & Loyalty Concierge Desks",
        detail:
          "Dedicated booking support, loyalty points assistance, and direct hotel or airline partner coordination.",
        slaTarget: "94%+ CSAT",
      },
      {
        title: "Supplier Settlement & Refund Audits",
        detail:
          "No-show fee checks, OTA commission reconciliation, and duplicate booking cleanup with clean audit trails.",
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
