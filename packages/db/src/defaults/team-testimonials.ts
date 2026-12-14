export interface TeamMemberRecord {
  id: string;
  name: string;
  role: string;
  specialty: string;
  image: string;
  linkedinUrl: string;
  xUrl: string;
  githubUrl: string;
  email: string;
  sortOrder: number;
  published: boolean;
}

export interface TestimonialRecord {
  id: string;
  rowGroup: number;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  sortOrder: number;
  published: boolean;
}

export const DEFAULT_TEAM_MEMBERS: TeamMemberRecord[] = [
  {
    id: "tm-01",
    name: "Daniel Whitmore",
    role: "Chief Operating Officer",
    specialty: "16 yrs Global CX Operations",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "https://linkedin.com",
    xUrl: "https://x.com",
    githubUrl: "",
    email: "daniel@aura.com",
    sortOrder: 1,
    published: true,
  },
  {
    id: "tm-02",
    name: "Amara Okafor",
    role: "VP of Workforce & QA",
    specialty: "Agent-First Training & 24/7 Staffing",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "https://linkedin.com",
    xUrl: "https://x.com",
    githubUrl: "",
    email: "amara@aura.com",
    sortOrder: 2,
    published: true,
  },
  {
    id: "tm-03",
    name: "Imran Siddiqui",
    role: "Head of SLA & Compliance",
    specialty: "Fintech, HIPAA & Security Audits",
    image:
      "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "https://linkedin.com",
    xUrl: "",
    githubUrl: "https://github.com",
    email: "imran@aura.com",
    sortOrder: 3,
    published: true,
  },
  {
    id: "tm-04",
    name: "Nadia Laurent",
    role: "Director of Global Delivery",
    specialty: "Multilingual 24/7 Support Teams",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "https://linkedin.com",
    xUrl: "https://x.com",
    githubUrl: "",
    email: "nadia@aura.com",
    sortOrder: 4,
    published: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: "t-1",
    rowGroup: 1,
    quote:
      "Aura trained and launched 45 dedicated fraud specialists in 12 days. First-contact resolution jumped to 98.2%, and our weekend dispute backlog disappeared completely.",
    author: "Elena Rostova",
    role: "VP of Customer Operations",
    company: "PayPulse Global",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 1,
    published: true,
  },
  {
    id: "t-2",
    rowGroup: 1,
    quote:
      "Their Tier-2 support engineers plugged right into our ticketing and log workflows. Critical incident triage dropped from 22 minutes to 45 seconds flat.",
    author: "Marcus Vance",
    role: "Chief Technology Officer",
    company: "AeroCloud Systems",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 2,
    published: true,
  },
  {
    id: "t-3",
    rowGroup: 1,
    quote:
      "Peak holiday surges used to be our biggest operational headache. With Aura's core and seasonal support teams, we handled a 340% volume jump without a single missed SLA.",
    author: "Sarah Jenkins",
    role: "Head of Global Care",
    company: "Nordic Brands Collective",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 3,
    published: true,
  },
  {
    id: "t-4",
    rowGroup: 1,
    quote:
      "In healthcare, empathy and strict HIPAA privacy are non-negotiable. Aura's care coordinators hold a 99.4% QA score across more than 80,000 patient inquiries a month.",
    author: "Dr. Julian Becker",
    role: "VP of Patient Experience",
    company: "TeleHealth Direct",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 4,
    published: true,
  },
  {
    id: "t-5",
    rowGroup: 1,
    quote:
      "Aura's trainers turned our 400-page knowledge base into clear agent playbooks in 10 days. Our dedicated Tier-1 team hit 96% first-contact resolution in their very first week live.",
    author: "David Chen",
    role: "Head of Revenue Operations",
    company: "HyperScale SaaS",
    avatar:
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 5,
    published: true,
  },
  {
    id: "t-6",
    rowGroup: 1,
    quote:
      "Handling 24/7 shipment exceptions across 14 time zones takes genuine round-the-clock coordination. Aura cut our dispatch delays by 55% while saving 40% in operating costs.",
    author: "Camila Morales",
    role: "Director of CX & Logistics",
    company: "FreightLink 3PL",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 6,
    published: true,
  },
  {
    id: "t-7",
    rowGroup: 2,
    quote:
      "Security review and PCI-DSS readiness are usually the slowest part of onboarding a BPO partner. Aura cleared our SOC-2 Type II audit cleanly from day one.",
    author: "Alexander Wright",
    role: "Chief Operating Officer",
    company: "Vanguard Digital Bank",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 7,
    published: true,
  },
  {
    id: "t-8",
    rowGroup: 2,
    quote:
      "Our marketplace seller and listing queues never stop. Aura's moderation team keeps fraudulent listings below 0.02% across three million active catalog items.",
    author: "Sophia Al-Mansoor",
    role: "VP of Trust & Safety",
    company: "Bazaar Global Markets",
    avatar:
      "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 8,
    published: true,
  },
  {
    id: "t-9",
    rowGroup: 2,
    quote:
      "Developer support requires real technical fluency. Aura's support engineers debug webhooks, check API payloads, and send clean bug reports directly to our engineering leads.",
    author: "Liam O'Connor",
    role: "Head of Customer Engineering",
    company: "CloudScale Software",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 9,
    published: true,
  },
  {
    id: "t-10",
    rowGroup: 2,
    quote:
      "Aura's HR operations specialists cut our employee onboarding cycle from three weeks to four business days—with weekly reporting that keeps every stakeholder aligned.",
    author: "Rachel Zhang",
    role: "VP of People & Operations",
    company: "OmniCare Health",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 10,
    published: true,
  },
  {
    id: "t-11",
    rowGroup: 2,
    quote:
      "When winter storms ground flights, every minute matters. Aura's dedicated rebooking team re-routed 12,000 passengers with an average hold time under 30 seconds.",
    author: "Henrik Lindqvist",
    role: "Global CX Director",
    company: "Krono Mobility & Travel",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 11,
    published: true,
  },
  {
    id: "t-12",
    rowGroup: 2,
    quote:
      "From live chat shopping advice to VIP customer retention, Aura works like an extension of our in-house team. Repeat customer lifetime value grew 28% year over year.",
    author: "Maya Patel",
    role: "Chief Marketing Officer",
    company: "Direct Brands Collective",
    avatar:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 12,
    published: true,
  },
];
