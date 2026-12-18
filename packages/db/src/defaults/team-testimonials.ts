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
    specialty: "Global CX & Dedicated Operations",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "",
    xUrl: "",
    githubUrl: "",
    email: "contact@auraconnectbpo.com",
    sortOrder: 1,
    published: true,
  },
  {
    id: "tm-02",
    name: "Amara Okafor",
    role: "VP of Workforce & QA",
    specialty: "People-First Training & QA Calibration",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "",
    xUrl: "",
    githubUrl: "",
    email: "contact@auraconnectbpo.com",
    sortOrder: 2,
    published: true,
  },
  {
    id: "tm-03",
    name: "Imran Siddiqui",
    role: "Head of Security & Governance",
    specialty: "GDPR, Clean-Desk & Access Controls",
    image:
      "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "",
    xUrl: "",
    githubUrl: "",
    email: "contact@auraconnectbpo.com",
    sortOrder: 3,
    published: true,
  },
  {
    id: "tm-04",
    name: "Nadia Laurent",
    role: "Director of Client Delivery",
    specialty: "UK Accountancy & Multi-Shift Teams",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
    linkedinUrl: "",
    xUrl: "",
    githubUrl: "",
    email: "contact@auraconnectbpo.com",
    sortOrder: 4,
    published: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: "t-1",
    rowGroup: 1,
    quote:
      "Aura built our 14-person KYB and disputes team in two weeks flat. Our merchant approval times dropped from ten days to same-day without sacrificing accuracy.",
    author: "Hannah Whitfield",
    role: "Head of Risk Operations",
    company: "Northbridge Payments",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 1,
    published: true,
  },
  {
    id: "t-2",
    rowGroup: 1,
    quote:
      "Their technical support engineers slotted straight into our ticketing and log workflows. Our developers got over 25 hours a week back almost immediately.",
    author: "Tom Gallagher",
    role: "VP of Engineering",
    company: "MetricGrid Software",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 2,
    published: true,
  },
  {
    id: "t-3",
    rowGroup: 1,
    quote:
      "Q4 used to bury our internal inbox for weeks. Aura's core-plus-seasonal setup kept live chat under a minute through Black Friday while lifting our exchange retention.",
    author: "Claire Beaumont",
    role: "Customer Experience Director",
    company: "Harbour & Loom Retail",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 3,
    published: true,
  },
  {
    id: "t-4",
    rowGroup: 1,
    quote:
      "In patient care, warmth and privacy matter equally. Aura's coordinators feel like part of our clinic team and cut our intake backlog in less than a month.",
    author: "Dr. Imran Qureshi",
    role: "Operations Medical Director",
    company: "Alderbrook Care Network",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 4,
    published: true,
  },
  {
    id: "t-5",
    rowGroup: 1,
    quote:
      "Having UK-trained accountants prepare clean FRS 105 drafts, VAT schedules, and SA100 working papers transformed our January Self Assessment season.",
    author: "Oliver Grant",
    role: "Managing Partner",
    company: "Grant & Co Chartered Accountants",
    avatar:
      "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 5,
    published: true,
  },
  {
    id: "t-6",
    rowGroup: 1,
    quote:
      "Handling overnight shipment delays takes calm, detail-oriented coordinators. Aura cut our dispatch notification lag in half while lowering shift overhead significantly.",
    author: "Camila Morales",
    role: "Director of Operations",
    company: "Portline Freight Group",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 6,
    published: true,
  },
  {
    id: "t-7",
    rowGroup: 2,
    quote:
      "Our InfoSec review was thorough, and Aura passed cleanly by operating strictly inside our VPN and VDI workspace with documented clean-desk controls.",
    author: "Alexander Reid",
    role: "Chief Operating Officer",
    company: "Clearway Financial",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 7,
    published: true,
  },
  {
    id: "t-8",
    rowGroup: 2,
    quote:
      "Our seller onboarding and catalog checks never stop growing. Aura's back-office analysts keep listing quality consistent every single week with transparent reporting.",
    author: "Nadia Al-Harbi",
    role: "Head of Marketplace Ops",
    company: "SouqCraft Commerce",
    avatar:
      "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 8,
    published: true,
  },
  {
    id: "t-9",
    rowGroup: 2,
    quote:
      "Software buyers expect real technical clarity, not generic macros. Aura's support team checks API logs, reproduces edge cases cleanly, and keeps our CSAT above 94%.",
    author: "Liam O'Connor",
    role: "Head of Customer Support",
    company: "Stackline Analytics",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 9,
    published: true,
  },
  {
    id: "t-10",
    rowGroup: 2,
    quote:
      "Aura's HR coordinators cut our new-hire onboarding prep from two weeks down to four business days—and our hiring managers finally get same-day interview scheduling.",
    author: "Rachel Brooks",
    role: "VP of People Operations",
    company: "Wellspring Health Group",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 10,
    published: true,
  },
  {
    id: "t-11",
    rowGroup: 2,
    quote:
      "When winter weather disrupted weekend bookings, Aura's dedicated travel desk kept every guest updated calmly and cleared the rebooking queue before Monday morning.",
    author: "Henrik Lind",
    role: "Head of Guest Services",
    company: "NordicStay Travel",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 11,
    published: true,
  },
  {
    id: "t-12",
    rowGroup: 2,
    quote:
      "Their weekly QA calibration calls are what set them apart. We never feel like an outsourced ticket number—the team genuinely understands our customers and brand voice.",
    author: "Priya Nair",
    role: "Head of Retention & Care",
    company: "Kestrel Direct Brands",
    avatar:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=200&h=200&q=80",
    sortOrder: 12,
    published: true,
  },
];
