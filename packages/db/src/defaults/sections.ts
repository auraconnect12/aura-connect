export interface SiteSectionDefault {
  key: string;
  label: string;
  category:
    | "home"
    | "about"
    | "services"
    | "contact"
    | "security"
    | "careers"
    | "tools"
    | "archives"
    | "legal"
    | "global";
  payload: Record<string, unknown>;
}

export interface HomeHeroPayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  trustLine: string;
  ctaLabel: string;
  backgroundImage: string;
}

export interface HomeAboutPayload {
  eyebrow: string;
  headline: string;
  description: string;
  statValue: string;
  statDescription: string;
  bottomSummary: string;
  imageUrl: string;
}

export interface HomeHowItWorksPayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  steps: { step: string; title: string; description: string }[];
}

export interface HomeCtaPayload {
  headline: string;
  subtext: string;
  primaryLabel: string;
  secondaryLabel: string;
}

export interface HomeFaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface HomeFaqsPayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  ctaCardTitle: string;
  ctaCardDescription: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
  items: HomeFaqItem[];
}

export interface HomeExtrasPayload {
  servicesEyebrow?: string;
  servicesHeadline?: string;
  servicesSubtext?: string;
  industriesEyebrow?: string;
  industriesHeadline?: string;
  industriesSubtext?: string;
  industriesCommandLabel?: string;
  engagementEyebrow: string;
  engagementHeadline: string;
  engagementSubtext: string;
  teamEyebrow: string;
  teamHeadline: string;
  teamSubtext: string;
  testimonialsEyebrow: string;
  testimonialsHeadline: string;
  testimonialsSubtext: string;
}

export interface HomeClientLogoItem {
  id: string;
  name: string;
  imageUrl: string;
  presetKey: string;
  showOnAbout: boolean;
  active: boolean;
}

export interface HomeLogoCloudPayload {
  cardHeadline: string;
  cardDescription: string;
  cardCtaLabel: string;
  cardCtaHref: string;
  aboutStripHeading: string;
  logos: HomeClientLogoItem[];
}

export interface EngagementModelCardPayload {
  id: string;
  number: string;
  badge: string;
  title: string;
  hook: string;
  description: string;
  specs: { label: string; value: string }[];
  highlights: string[];
  ctaText: string;
  ctaHref: string;
  isPrimary?: boolean;
}

export interface HomeEngagementPayload {
  models: EngagementModelCardPayload[];
}

export interface CareersPagePayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  primaryCta: string;
  secondaryCta: string;
  heroImage: string;
  academyEyebrow: string;
  academyHeadline: string;
  academySubtext: string;
  academyLevels: {
    step: string;
    title: string;
    timeframe: string;
    summary: string;
  }[];
  standardsEyebrow: string;
  standardsHeadline: string;
  safetyDomain: string;
}

export interface CapacityPlannerChannelPreset {
  id: "voice" | "live-chat" | "email-tickets";
  label: string;
  serviceId: string;
  handleSeconds: number;
  acwSeconds: number;
  concurrency: number;
  targetSlaPct: number;
  targetAnswerSeconds: number;
  dailyVolume: number;
  intervalVolume: number;
}

export interface CapacityPlannerPagePayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  defaultShrinkagePct: number;
  defaultMaxOccupancyPct: number;
  channelPresets: CapacityPlannerChannelPreset[];
}

export interface StatusPagePayload {
  headline: string;
  subtext: string;
  pillars: {
    code: string;
    name: string;
    status: string;
    redundancy: string;
    detail: string;
  }[];
  continuityWindows: {
    window: string;
    coverage: string;
    sla: string;
  }[];
  escalationTiers: {
    severity: string;
    scope: string;
    ackSla: string;
    remediation: string;
  }[];
}

export interface RoiEstimatorPagePayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  practiceRatesUsd: Record<string, number>;
  ukAccountancyRateGbp: number;
  ukAccountancyHourlyChargeOutGbp: number;
}

export interface ArchivesPagesPayload {
  industriesEyebrow: string;
  industriesHeadline: string;
  industriesSubtext: string;
  caseStudiesEyebrow: string;
  caseStudiesHeadline: string;
  caseStudiesSubtext: string;
  blogEyebrow: string;
  blogHeadline: string;
  blogSubtext: string;
}

export interface AboutHeroPayload {
  pillLabel: string;
  headline: string;
  subtext: string;
  imageUrl: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface AboutStoryPayload {
  storyEyebrow: string;
  storyHeadline: string;
  storyParagraph: string;
  storyImage: string;
  principles: { number: string; title: string; detail: string }[];
  metricsEyebrow: string;
  metricsHeadline: string;
  metricsSubtext: string;
  ledgerMetrics: { value: string; label: string }[];
  valuesHeadline: string;
  valuesSubtext: string;
  valuesImage: string;
  valuesList: { title: string; description: string }[];
}

export interface ServicesPagePayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  primaryCta: string;
  secondaryCta: string;
  heroImage: string;
  benchmarks: { value: string; label: string }[];
  governanceEyebrow: string;
  governanceHeadline: string;
  governanceSubtext: string;
  governancePillars: { number: string; title: string; description: string }[];
  deploymentEyebrow: string;
  deploymentHeadline: string;
  deploymentSubtext: string;
  deploymentStages: { window: string; title: string; description: string }[];
}

export interface ContactPagePayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  phoneDisplay: string;
  emailDisplay: string;
  slaTargetText: string;
  nextSteps: { step: string; title: string; detail: string }[];
  hubsEyebrow: string;
  hubsHeadline: string;
  hubsSubtext: string;
  hubs: {
    city: string;
    role: string;
    address: string;
    timezone: string;
    focus: string;
  }[];
}

export interface ContactFormPayload {
  proposalTabLabel: string;
  careersTabLabel: string;
  generalTabLabel: string;
  seatTiers: string[];
  coverageModes: string[];
  careerHubs: string[];
  careerRoles: string[];
  generalTopics: string[];
  submitButtonLabel: string;
  thankYouTitle: string;
  thankYouMessage: string;
  thankYouEmailSubject: string;
  notifyRecipientOverride: string;
}

export interface SecurityPagePayload {
  eyebrow: string;
  headline: string;
  subtext: string;
  primaryCta: string;
  certifications: {
    code: string;
    scope: string;
    cadence: string;
    detail: string;
  }[];
  controls: { number: string; title: string; detail: string }[];
  procurementFaqs?: { q: string; a: string }[];
}

export interface LegalSectionBlock {
  heading: string;
  body: string[];
}

export interface LegalDocumentPayload {
  eyebrow: string;
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  summary: string;
  sections: LegalSectionBlock[];
}

export interface LegalPagesPayload {
  privacy: LegalDocumentPayload;
  terms: LegalDocumentPayload;
  cookies: LegalDocumentPayload;
}

export interface SiteGlobalPayload {
  brandName: string;
  tagline: string;
  footerSummary: string;
  systemStatusText: string;
  contactEmail: string;
}

export type SocialPlatform =
  | "linkedin"
  | "x"
  | "instagram"
  | "facebook"
  | "youtube"
  | "tiktok"
  | "github"
  | "whatsapp";

export interface DynamicContactEntry {
  id: string;
  kind: "phone" | "email" | "address" | "hours";
  label: string;
  value: string;
}

export interface DynamicSocialEntry {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface SiteSettingsPayload {
  branding: {
    logoLightUrl: string;
    logoDarkUrl: string;
    logoAlt: string;
    headerLogoHeightPx: number;
    footerLogoHeightPx: number;
    headerLogoAlign: "left" | "center";
    footerLogoAlign: "left" | "center";
  };
  whatsapp: {
    enabled: boolean;
    position: "left" | "right";
    phoneNumber: string;
    prefillMessage: string;
    tooltipLabel: string;
  };
  contacts: DynamicContactEntry[];
  socials: DynamicSocialEntry[];
  theme: {
    forestColor: string;
    forestSurfaceColor: string;
    primaryColor: string;
    primaryHoverColor: string;
    backgroundColor: string;
  };
  visibility: {
    pages: {
      about: boolean;
      services: boolean;
      industries: boolean;
      caseStudies: boolean;
      blog: boolean;
      careers: boolean;
      security: boolean;
      contact: boolean;
      play?: boolean;
      capacityPlanner?: boolean;
      status?: boolean;
      privacy?: boolean;
      terms?: boolean;
      cookies?: boolean;
    };
    heroVariant?: "v1" | "v2";
    homeSections: {
      hero: boolean;
      logoCloud: boolean;
      about: boolean;
      services: boolean;
      howItWorks: boolean;
      industries: boolean;
      engagementModels: boolean;
      team: boolean;
      testimonials: boolean;
      faqs: boolean;
      cta: boolean;
    };
    aboutSections: {
      hero: boolean;
      clients: boolean;
      mission: boolean;
      metrics: boolean;
      delivery: boolean;
      principles: boolean;
      team: boolean;
      testimonials: boolean;
      faqs: boolean;
      cta: boolean;
    };
    servicesSections: {
      hero: boolean;
      catalog: boolean;
      delivery: boolean;
      deployment: boolean;
      faq: boolean;
      estimator: boolean;
      cta: boolean;
    };
    careersSections: {
      hero: boolean;
      jobBoard: boolean;
      academy: boolean;
      standards: boolean;
    };
    statusSections?: {
      pillars: boolean;
      slaCalculator: boolean;
      shiftsAndEscalation: boolean;
    };
    securitySections?: {
      frameworks: boolean;
      trustAudit: boolean;
      controls: boolean;
      faqs: boolean;
    };
  };
}

export const DEFAULT_SITE_SECTIONS: SiteSectionDefault[] = [
  {
    key: "home.hero",
    label: "Home Hero Banner",
    category: "home",
    payload: {
      eyebrow: "Dedicated BPO & Customer Operations Partner",
      headline: "Scale your operations. Deliver world-class support.",
      subtext:
        "Dedicated customer care teams, technical helpdesks, finance & accountancy, and back-office specialists built around your brand voice and daily workflows.",
      trustLine: "24/7 Global Coverage • Dedicated Brand Teams • GDPR, CCPA & ISO-Aligned Security",
      ctaLabel: "Get a Proposal",
      backgroundImage: "/hero-6.png",
    } satisfies HomeHeroPayload,
  },
  {
    key: "home.logoCloud",
    label: "Home Logo Cloud & Client Strip",
    category: "home",
    payload: {
      cardHeadline: "Trusted by growing brands & global operations teams",
      cardDescription:
        "Delivering responsive 24/7 global customer care, technical helpdesks, finance operations, and secure back-office execution.",
      cardCtaLabel: "View client outcomes",
      cardCtaHref: "/case-studies",
      aboutStripHeading:
        "Trusted by founders and operations leaders across growth-stage brands",
      logos: [
        { id: "logo-1", name: "Apex", imageUrl: "", presetKey: "logo01", showOnAbout: true, active: true },
        { id: "logo-2", name: "Vertex", imageUrl: "", presetKey: "logo02", showOnAbout: true, active: true },
        { id: "logo-3", name: "Pulse", imageUrl: "", presetKey: "logo03", showOnAbout: true, active: true },
        { id: "logo-4", name: "Lumina", imageUrl: "", presetKey: "logo04", showOnAbout: true, active: true },
        { id: "logo-5", name: "Strata", imageUrl: "", presetKey: "logo05", showOnAbout: true, active: true },
        { id: "logo-6", name: "Kinetix", imageUrl: "", presetKey: "logo06", showOnAbout: false, active: true },
        { id: "logo-7", name: "Solis", imageUrl: "", presetKey: "logo07", showOnAbout: false, active: true },
        { id: "logo-8", name: "Meridian", imageUrl: "", presetKey: "logo08", showOnAbout: false, active: true },
        { id: "logo-9", name: "Onyx", imageUrl: "", presetKey: "logo09", showOnAbout: false, active: true },
      ],
    } satisfies HomeLogoCloudPayload,
  },
  {
    key: "home.about",
    label: "Home Who We Are Section",
    category: "home",
    payload: {
      eyebrow: "Who We Are",
      headline: "Dedicated BPO teams that feel like your own.",
      description:
        "Aura Connect builds full-time customer support teams, hands-on QA leadership, and structured back-office operations—helping growing companies deliver responsive 24/7 service while reducing operating overhead by up to 50%.",
      statValue: "50%",
      statDescription: "Average operating cost savings compared to local in-house hiring.",
      bottomSummary:
        "Trained full-time specialists working inside your own tools with weekly quality reviews, clear reporting, and sub-60-second live response targets.",
      imageUrl:
        "https://images.unsplash.com/photo-1506787497326-c2736dde1bef?q=80&w=784&auto=format&fit=crop",
    } satisfies HomeAboutPayload,
  },
  {
    key: "home.howItWorks",
    label: "Home How It Works Timeline",
    category: "home",
    payload: {
      eyebrow: "How It Works",
      headline: "From workflow audit to full live coverage in 14 days.",
      subtext:
        "In two structured weeks, Aura recruits, trains, and launches your dedicated outsourcing team inside your existing software with zero disruption.",
      ctaLabel: "Schedule an Onboarding Briefing",
      steps: [
        {
          step: "Step 1",
          title: "Discovery & Workflow Audit",
          description:
            "We review your ticket volumes, peak hours, response targets, and escalation rules—aligning directly with your existing CRM, helpdesk, and phone tools.",
        },
        {
          step: "Step 2",
          title: "Hiring & Brand Immersion",
          description:
            "We match domain-experienced specialists and train them thoroughly on your brand voice, product guides, policies, and customer escalation paths.",
        },
        {
          step: "Step 3",
          title: "Practice Drills & QA Sign-Off",
          description:
            "Every specialist completes graded mock calls, live chat drills, and supervised shadow queues—passing a 95% quality review before speaking with customers.",
        },
        {
          step: "Step 4",
          title: "24/7 Launch & Weekly Reviews",
          description:
            "Your team goes live against clear service benchmarks with a dedicated Team Lead, weekly QA calibration calls, and flexible scaling as demand grows.",
        },
      ],
    } satisfies HomeHowItWorksPayload,
  },
  {
    key: "home.cta",
    label: "Global Bottom CTA Banner",
    category: "home",
    payload: {
      headline: "Customer operations built to grow with you",
      subtext:
        "Get faster replies, happier customers, and a dedicated outsourcing team that protects your brand voice at every stage of growth.",
      primaryLabel: "Schedule consultation",
      secondaryLabel: "Estimate your savings",
    } satisfies HomeCtaPayload,
  },
  {
    key: "home.extras",
    label: "Home Section Headings (Services, Industries, Engagement, Team & Reviews)",
    category: "home",
    payload: {
      servicesEyebrow: "Our Services",
      servicesHeadline: "Services.",
      servicesSubtext:
        "Specialized customer support, technical helpdesk, UK accountancy, outbound sales, and back-office outsourcing built for growing businesses.",
      industriesEyebrow: "Specialized Sectors",
      industriesHeadline: "Focused operations built for demanding industries",
      industriesSubtext:
        "With Aura Connect, industry-ready workflows, strict data privacy, and dedicated team management come together under one accountable partner.",
      industriesCommandLabel: "Aura Operations Hub",
      engagementEyebrow: "Engagement Models",
      engagementHeadline: "Flexible staffing models built around your volume.",
      engagementSubtext:
        "From 100% dedicated brand teams to shared after-hours queues and fixed-scope projects, choose the outsourcing structure that fits your goals.",
      teamEyebrow: "Operations Leadership",
      teamHeadline: "Led by hands-on operators who know the floor.",
      teamSubtext:
        "Our delivery leads and quality managers bring practical experience running high-performing customer care, accountancy, and technical support teams.",
      testimonialsEyebrow: "Client Stories",
      testimonialsHeadline: "Trusted by operations leaders around the world.",
      testimonialsSubtext:
        "See how fintech, SaaS, healthcare, retail, finance, and logistics teams worldwide clear backlogs, speed up replies, and improve retention with Aura.",
    } satisfies HomeExtrasPayload,
  },
  {
    key: "home.engagement",
    label: "Home Engagement Model Cards",
    category: "home",
    payload: {
      models: [
        {
          id: "dedicated",
          number: "01",
          badge: "Exclusive Capacity",
          title: "Dedicated Teams",
          hook: "100% full-time specialists trained exclusively for your brand.",
          description:
            "Built for growing companies and established firms that want full brand immersion, native tool workflows, and direct team leadership.",
          specs: [
            { label: "Commitment", value: "100% Dedicated FTEs" },
            { label: "Management", value: "Dedicated Team Lead & QA Coach" },
            { label: "Integration", value: "Native CRM & Helpdesk" },
            { label: "Structure", value: "Predictable monthly retainer" },
            { label: "Ramp-Up Time", value: "14–21 days to go-live" },
          ],
          highlights: [
            "Zero client-sharing — agents work exclusively for your brand",
            "Weekly QA reviews & transparent performance scorecards",
            "Flexible scaling as ticket volume or seasonal demand grows",
          ],
          ctaText: "Scope a dedicated team",
          ctaHref: "/contact?model=dedicated",
          isPrimary: true,
        },
        {
          id: "shared",
          number: "02",
          badge: "Flexible Multi-Client",
          title: "Shared Operations",
          hook: "Trained specialists covering peak surges, weekends, and after-hours queues.",
          description:
            "Ideal for seasonal demand spikes, overnight inquiries, and 24/7 customer coverage without paying for idle full-time seats during quiet hours.",
          specs: [
            { label: "Commitment", value: "Shared / Fractional Capacity" },
            { label: "Availability", value: "24/7/365 Omnichannel" },
            { label: "Supervision", value: "Assigned QA & shift leads" },
            { label: "Structure", value: "Flexible monthly allocation" },
            { label: "Ramp-Up Time", value: "Rapid 5–7 day onboarding" },
          ],
          highlights: [
            "Fast live chat and voice coverage across overnight & weekend hours",
            "Pay only for active coverage blocks instead of idle seats",
            "Clean daily shift handovers back to your daytime staff",
          ],
          ctaText: "Explore shared plans",
          ctaHref: "/contact?model=shared",
          isPrimary: false,
        },
        {
          id: "project",
          number: "03",
          badge: "Fixed Outcome Sprint",
          title: "Project-Based",
          hook: "Focused short-term operations sprints with clear deliverables.",
          description:
            "Time-bound initiatives led by experienced operators — from clearing ticket backlogs and catalog audits to data cleanup and CRM migrations.",
          specs: [
            { label: "Commitment", value: "Dedicated project team" },
            { label: "Scope", value: "Clear milestones & QA targets" },
            { label: "Deliverables", value: "Verified data & process docs" },
            { label: "Structure", value: "Fixed-scope milestone billing" },
            { label: "Duration", value: "2 to 12 week engagements" },
          ],
          highlights: [
            "No long-term lock-in or ongoing seat overhead",
            "Supervised by seasoned Quality Assurance & project leads",
            "Easy transition into an ongoing team after sprint completion",
          ],
          ctaText: "Discuss project sprint",
          ctaHref: "/contact?model=project",
          isPrimary: false,
        },
      ],
    } satisfies HomeEngagementPayload,
  },
  {
    key: "home.faqs",
    label: "Home FAQs & Answers",
    category: "home",
    payload: {
      eyebrow: "Frequently Asked Questions",
      headline: "Clear answers before you build your team.",
      subtext:
        "Straightforward details on onboarding timelines, quality reviews, data privacy, and flexible outsourcing contracts.",
      ctaCardTitle: "Need a custom team plan or cost estimate?",
      ctaCardDescription:
        "Talk directly with one of our operations directors—most inquiries receive a clear tailored response within one business day.",
      ctaPrimaryLabel: "Speak with Operations",
      ctaSecondaryLabel: "Review Security Controls",
      items: [
        {
          id: "faq-launch",
          category: "Onboarding",
          question: "How quickly can Aura launch a dedicated customer support team?",
          answer:
            "Most dedicated teams launch within 14 to 21 business days of scope approval. Week one covers workflow mapping, hiring, and secure tool access; week two covers brand training, practice drills, and supervised shadow queues before live launch.",
        },
        {
          id: "faq-workflows",
          category: "Operations",
          question: "Will your specialists work inside our existing CRM and helpdesk?",
          answer:
            "Yes. Our teams work directly inside your current helpdesk, CRM, cloud accounting suite, or phone system using role-based access—so you keep complete ownership and visibility without migrating software.",
        },
        {
          id: "faq-governance",
          category: "Quality",
          question: "How do you manage quality assurance (QA) and weekly reporting?",
          answer:
            "Every team is supported by a dedicated Team Lead and QA Reviewer who audit real calls, chats, and tickets every week against your brand scorecard. You receive clear weekly reports tracking CSAT, response speed, and resolution quality.",
        },
        {
          id: "faq-security",
          category: "Security",
          question: "How do you keep our customer and financial data secure?",
          answer:
            "We enforce strict NDA protection, clean-desk office policies, role-based SSO/MFA access, disabled local downloads, and GDPR- and ISO 27001-aligned security controls—and we can operate entirely inside your VPN or virtual desktop.",
        },
        {
          id: "faq-commercial",
          category: "Commercial",
          question: "What are the minimum team sizes and seasonal scaling options?",
          answer:
            "Dedicated teams can start from just 2–3 full-time specialists on transparent monthly retainers. For holiday spikes, January tax deadlines, or product launches, you can add flexible capacity without long-term lock-in.",
        },
        {
          id: "faq-multilingual",
          category: "Coverage",
          question: "Can we combine 24/7 customer support with back-office or accountancy work?",
          answer:
            "Yes. Many clients combine customer support, Tier 1–2 technical helpdesks, UK bookkeeping, or back-office verification under one operations lead and one consolidated monthly report.",
        },
        {
          id: "faq-tone",
          category: "Onboarding",
          question: "How do you keep outsourced agents aligned with our brand voice?",
          answer:
            "We take a people-first approach—investing in thorough onboarding, supportive coaching, and dedicated brand assignments rather than crowded shared floors. Every agent passes brand-voice simulations with your managers before going live.",
        },
      ],
    } satisfies HomeFaqsPayload,
  },
  {
    key: "about.hero",
    label: "About Page Hero",
    category: "about",
    payload: {
      pillLabel: "About Aura Connect",
      headline: "Real people, trained and backed for reliable scale.",
      subtext:
        "Aura Connect builds dedicated customer support, technical helpdesk, finance, and back-office teams for global companies that refuse to trade quality for scale.",
      imageUrl:
        "https://images.unsplash.com/photo-1573164574572-cb89e39749b4?auto=format&fit=crop&w=1000&q=80",
      primaryCta: "Book a Discovery Call",
      secondaryCta: "Explore Services",
    } satisfies AboutHeroPayload,
  },
  {
    key: "about.story",
    label: "About Mission, Metrics & Principles",
    category: "about",
    payload: {
      storyEyebrow: "Our Story",
      storyHeadline: "Built because great brands deserve better than scripted call queues.",
      storyParagraph:
        "Aura Connect started with a straightforward observation: outsourcing breaks down when agents are spread across five unrelated brands, coached poorly, and treated like interchangeable seats. We built a people-first BPO model centered on dedicated teams, weekly QA coaching, and one accountable delivery lead per client.",
      storyImage:
        "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80",
      principles: [
        {
          number: "01",
          title: "Dedicated teams, never crowded queues",
          detail:
            "Your customers speak with named specialists trained exclusively on your products, policies, and tone of voice.",
        },
        {
          number: "02",
          title: "People-first training & weekly QA",
          detail:
            "Supported, well-trained specialists deliver better customer satisfaction. Weekly coaching and joint reviews keep quality steady.",
        },
        {
          number: "03",
          title: "Clear reporting you can verify",
          detail:
            "Weekly performance summaries, transparent billing, and one senior delivery lead accountable for your daily results.",
        },
      ],
      metricsEyebrow: "Operational Standards",
      metricsHeadline: "Measured in real tickets, reviewed every week.",
      metricsSubtext:
        "We focus on practical day-to-day benchmarks—response speed, resolution quality, and retention—reviewed openly with your team every week.",
      ledgerMetrics: [
        { value: "Up to 50%", label: "Typical cost savings vs. local in-house hiring" },
        { value: "95%+", label: "Internal QA benchmark before live floor sign-off" },
        { value: "24/7", label: "Global shift coverage across Americas, EMEA & APAC hours" },
        { value: "14 Days", label: "Typical onboarding sprint from kickoff to live launch" },
      ],
      valuesHeadline: "Guided by clear standards, proven on the floor",
      valuesSubtext:
        "Three everyday commitments shape how we hire, train, and manage every client operation.",
      valuesImage:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      valuesList: [
        {
          title: "Honesty in Every Report",
          description:
            "We share real queue performance—strong weeks and tough weeks alike—so we can solve root causes early and build lasting trust.",
        },
        {
          title: "Invested Frontline People",
          description:
            "We combine thoughtful hiring, fair compensation, and structured growth paths so experienced specialists stay on your account long-term.",
        },
        {
          title: "Security Without Shortcuts",
          description:
            "Protecting client and customer privacy comes first, backed by NDA governance, clean-desk office rules, and role-based access.",
        },
      ],
    } satisfies AboutStoryPayload,
  },
  {
    key: "services.page",
    label: "Services Page Hero, Governance & Cadence",
    category: "services",
    payload: {
      eyebrow: "BPO Services & Capabilities",
      headline: "Dedicated BPO teams built for consistent, scalable service.",
      subtext:
        "Eight specialized outsourcing practices—from 24/7 customer support and technical helpdesks to UK accountancy, finance, back-office, HR, and creative operations.",
      primaryCta: "Scope a Dedicated Team",
      secondaryCta: "Browse 8 Services",
      heroImage:
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
      benchmarks: [
        { value: "08", label: "Specialized BPO Practices" },
        { value: "14–21d", label: "Dedicated Team Launch" },
        { value: "95%+", label: "QA Calibration Benchmark" },
        { value: "24/7", label: "Multi-Timezone Coverage" },
      ],
      governanceEyebrow: "Operational Governance",
      governanceHeadline: "Built for smooth handoffs and steady quality from week one.",
      governanceSubtext:
        "Adding headcount alone never fixes a messy queue. Every Aura service line pairs dedicated specialists with a Team Lead, clear playbooks, and weekly QA coaching.",
      governancePillars: [
        {
          number: "01",
          title: "Brand & SOP Training",
          description:
            "Dedicated trainers turn your internal guides into clear workflows, tone examples, and escalation steps before agents touch live tickets.",
        },
        {
          number: "02",
          title: "Weekly Joint QA Calibration",
          description:
            "Real calls, chats, and back-office cases are reviewed weekly alongside your managers so accuracy and empathy never slip.",
        },
        {
          number: "03",
          title: "Native Tool Integration",
          description:
            "Zero disruptive software migrations. Our specialists work right inside your approved CRM, helpdesk, or cloud accounting tools.",
        },
        {
          number: "04",
          title: "Strict Data Privacy Controls",
          description:
            "Paperless clean-desk operations, SSO/MFA access policies, staff NDAs, and GDPR- and ISO-aligned workstation safeguards.",
        },
      ],
      deploymentEyebrow: "14-Day Launch Plan",
      deploymentHeadline: "From signed scope to live coverage in two structured weeks.",
      deploymentSubtext:
        "A practical, step-by-step onboarding sprint keeps handoffs smooth before your dedicated team enters live queues.",
      deploymentStages: [
        {
          window: "Days 01–03",
          title: "Workflow & Volume Audit",
          description:
            "Review ticket history, peak-hour volume curves, target response times, and clear escalation rules.",
        },
        {
          window: "Days 04–08",
          title: "Team Selection & Access",
          description:
            "Match specialists by domain and language, complete NDAs, and configure secure workstation permissions.",
        },
        {
          window: "Days 09–12",
          title: "Training & Supervised Nesting",
          description:
            "Product immersion, mock customer drills, and live shadow queues reviewed closely by QA coaches.",
        },
        {
          window: "Days 13–14+",
          title: "Live Launch & Weekly Reviews",
          description:
            "Full shift coverage goes live with daily launch check-ins and weekly performance reviews with your lead.",
        },
      ],
    } satisfies ServicesPagePayload,
  },
  {
    key: "contact.page",
    label: "Contact Hero, Response Desk & Hubs",
    category: "contact",
    payload: {
      eyebrow: "Contact Operations",
      headline: "Speak directly with our operations leads.",
      subtext:
        "No endless phone trees or pushy sales scripts. Every inquiry goes straight to a senior delivery lead who can scope your exact workflow.",
      phoneDisplay: "",
      emailDisplay: "contact@auraconnectbpo.com",
      slaTargetText: "Within 1 Business Day (Direct Lead Reply)",
      nextSteps: [
        {
          step: "01",
          title: "Direct Lead Review",
          detail:
            "Your brief goes straight to an operations lead who understands your industry, channels, and timezone coverage.",
        },
        {
          step: "02",
          title: "30-Minute Scope Call",
          detail:
            "We walk through your daily volumes, shift hours, tools, and service priorities in one focused conversation.",
        },
        {
          step: "03",
          title: "Tailored Team Proposal",
          detail:
            "Receive a clear staffing plan, quality review cadence, launch timeline, and transparent monthly pricing within 24 hours.",
        },
      ],
      hubsEyebrow: "Global Shift Coverage",
      hubsHeadline: "Continuous coverage aligned to your business hours.",
      hubsSubtext:
        "Dedicated global teams operating across Americas, Europe, UK, Middle East, and APAC timezones for seamless around-the-clock continuity.",
      hubs: [],
    } satisfies ContactPagePayload,
  },
  {
    key: "contact.form",
    label: "Contact Form Config & Confirmation Email",
    category: "contact",
    payload: {
      proposalTabLabel: "Client Scoping & Proposal",
      careersTabLabel: "Careers & Talent",
      generalTabLabel: "General & Media",
      seatTiers: ["2–5 FTE", "6–15 FTE", "16–30 FTE", "30+ Custom Scale"],
      coverageModes: [
        "Business Hours (8/5)",
        "Extended (16/5)",
        "24/7 Follow-the-Sun",
      ],
      careerHubs: [
        "Global Remote",
        "Americas Timezone",
        "EMEA & UK Timezone",
        "APAC & Gulf Timezone",
        "Lahore Delivery Center (On-Site / Hybrid)",
      ],
      careerRoles: [
        "Customer Experience Specialist",
        "Technical Support Engineer",
        "Finance & Accountancy Specialist",
        "Outbound SDR Associate",
        "QA & Training Coach",
        "Operations Team Lead",
      ],
      generalTopics: [
        "Executive Briefing",
        "Security & Privacy Overview",
        "Privacy, Terms & Cookies",
        "Press & Media",
        "Strategic Partnership",
      ],
      submitButtonLabel: "Send Operational Brief",
      thankYouTitle: "We have received your operations inquiry.",
      thankYouMessage:
        "Thank you for reaching out to Aura Connect. A senior operations lead is reviewing your scope and will respond within one business day.",
      thankYouEmailSubject: "Thank you for contacting Aura Connect BPO",
      notifyRecipientOverride: "",
    } satisfies ContactFormPayload,
  },
  {
    key: "security.page",
    label: "Security & Compliance Page",
    category: "security",
    payload: {
      eyebrow: "Trust & Global Governance",
      headline: "Practical global data security built to pass client reviews cleanly.",
      subtext:
        "Strict clean-desk policies, locked managed workstations, mutual NDA governance, and GDPR-, CCPA-, ISO 27001-, HIPAA-, and PCI-aligned workflows enforced worldwide.",
      primaryCta: "Request Security Overview",
      certifications: [
        {
          code: "GLOBAL PRIVACY (GDPR & CCPA)",
          scope: "Cross-Border Data Protection & DPAs",
          cadence: "Standard Contractual Clauses & DPA Ready",
          detail:
            "Role-based least-privilege access, signed Data Processing Agreements, strict retention rules, and compliant cross-border data handling for global clients.",
        },
        {
          code: "ISO 27001-ALIGNED",
          scope: "Information Security Management",
          cadence: "Documented ISMS & Quarterly Access Audits",
          detail:
            "Structured risk management, encrypted network tunnels, enforced MFA/SSO, and audited physical and logical access controls across every delivery floor.",
        },
        {
          code: "HIPAA WORKFLOWS",
          scope: "Healthcare & Patient Privacy (PHI)",
          cadence: "BAA Readiness & Annual Privacy Training",
          detail:
            "Isolated patient-care workstations, screen-only EHR access with zero local file caching, and mandatory workforce privacy certification.",
        },
        {
          code: "PCI-SAFE HANDLING",
          scope: "Payment & Cardholder Operations",
          cadence: "Clean-Desk Floor & Masked Call Audio",
          detail:
            "Pause-and-resume payment masking, tokenized dispute handling, and strict paperless clean-desk enforcement for billing and fintech teams.",
        },
      ],
      controls: [
        {
          number: "01 // PHYSICAL & CLEAN-DESK",
          title: "Clean-Desk Operations Governance",
          detail:
            "Access-controlled operations floors, personal device locker rules, CCTV monitoring, and strict zero-paper workstation policies.",
        },
        {
          number: "02 // ENDPOINT & NETWORK",
          title: "Locked Managed Workspaces",
          detail:
            "Company-managed workstations with disabled USB ports, blocked local downloads, SSO/MFA login, and IP-allowlisted VPN access.",
        },
        {
          number: "03 // CONTINUITY",
          title: "Redundant Connectivity & Power",
          detail:
            "Dual-carrier fiber internet, automatic power backup, and structured shift handover protocols across Americas, EMEA, and APAC hours.",
        },
      ],
      procurementFaqs: [
        {
          q: "Can Aura operate strictly inside our existing VPN, SSO, and virtual desktop environment?",
          a: "Yes. Every dedicated team can work natively inside your identity provider, Citrix/AWS WorkSpaces VDI, or IP-restricted admin portal so client data never resides on local endpoints.",
        },
        {
          q: "What security documentation do you share during client onboarding and procurement?",
          a: "Under mutual NDA, we provide our Information Security Policy, Clean-Desk & Endpoint Control Matrix, International Data Processing Agreement (DPA / SCCs), staff screening standards, and Business Continuity Plan within 24 hours.",
        },
        {
          q: "How are remote roles secured compared to on-site clean-desk teams?",
          a: "Regulated financial, accountancy, and healthcare workflows run inside our access-controlled delivery floors. Approved remote roles operate on locked company-managed hardware with MFA and restricted network access.",
        },
        {
          q: "What happens if there is an ISP outage or regional power disruption?",
          a: "Our operations centers run on dual-carrier fiber lines with automatic failover and uninterrupted backup power, paired with documented shift continuity plans so global queues stay protected.",
        },
      ],
    } satisfies SecurityPagePayload,
  },
  {
    key: "careers.page",
    label: "Careers Hero, Academy & Standards",
    category: "careers",
    payload: {
      eyebrow: "Global Careers",
      headline: "Build your career inside teams engineered to last.",
      subtext:
        "Join dedicated customer care specialists, technical support engineers, finance & accountancy professionals, QA coaches, and operations leads supporting global brands.",
      primaryCta: "Explore Open Positions",
      secondaryCta: "How We Hire",
      heroImage:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
      academyEyebrow: "Aura Academy",
      academyHeadline: "A clear pathway from frontline specialist to leadership.",
      academySubtext:
        "We promote from within. Most of our QA Coaches and Operations Leads started on a dedicated client queue, with clear quarterly milestones for advancement.",
      academyLevels: [
        {
          step: "01 // FOUNDATION",
          title: "Certified Specialist",
          timeframe: "Month 0 – 6",
          summary:
            "Paid structured onboarding covering client brand voice, product knowledge, security hygiene, and supervised practice queues before going live.",
        },
        {
          step: "02 // MASTERY",
          title: "Senior / Subject Matter Expert",
          timeframe: "Month 6 – 12",
          summary:
            "Escalation handling, knowledge-base updates, and peer shadowing for incoming hires alongside higher performance bonus eligibility.",
        },
        {
          step: "03 // GOVERNANCE",
          title: "QA & Training Coach",
          timeframe: "Year 1 – 2",
          summary:
            "Run weekly scorecard calibrations with client managers, mentor frontline specialists, and lead new-hire onboarding sessions.",
        },
        {
          step: "04 // LEADERSHIP",
          title: "Operations Team Lead",
          timeframe: "Year 2+",
          summary:
            "Lead dedicated international client accounts across shifts, present weekly performance reviews, and develop future supervisors.",
        },
      ],
      standardsEyebrow: "Standards & Verification",
      standardsHeadline: "Fair pay, clear growth, and candidate safety.",
      safetyDomain: "@auraconnectbpo.com",
    } satisfies CareersPagePayload,
  },
  {
    key: "tools.capacityPlanner",
    label: "Erlang-C Capacity Planner Config",
    category: "tools",
    payload: {
      eyebrow: "Workforce Planning · Erlang-C",
      headline: "Erlang-C Capacity & Shift Planner.",
      subtext:
        "Model realistic seated agents, shrinkage-adjusted FTEs, average speed of answer, and hourly staffing curves using standard contact-center Erlang-C queuing math.",
      defaultShrinkagePct: 25,
      defaultMaxOccupancyPct: 85,
      channelPresets: [
        {
          id: "voice",
          label: "Inbound Voice",
          serviceId: "customer-experience",
          handleSeconds: 240,
          acwSeconds: 60,
          concurrency: 1,
          targetSlaPct: 80,
          targetAnswerSeconds: 20,
          dailyVolume: 900,
          intervalVolume: 120,
        },
        {
          id: "live-chat",
          label: "Live Chat",
          serviceId: "customer-experience",
          handleSeconds: 360,
          acwSeconds: 45,
          concurrency: 2,
          targetSlaPct: 85,
          targetAnswerSeconds: 30,
          dailyVolume: 1400,
          intervalVolume: 160,
        },
        {
          id: "email-tickets",
          label: "Tier-2 Tech / Tickets",
          serviceId: "technical-support",
          handleSeconds: 540,
          acwSeconds: 90,
          concurrency: 1,
          targetSlaPct: 90,
          targetAnswerSeconds: 180,
          dailyVolume: 450,
          intervalVolume: 65,
        },
      ],
    } satisfies CapacityPlannerPagePayload,
  },
  {
    key: "tools.status",
    label: "Operations Continuity & Reliability Status",
    category: "tools",
    payload: {
      headline: "Operations continuity, service governance & redundancy standards.",
      subtext:
        "How Aura Connect maintains reliable 24/7 customer operations, dual-ISP connectivity, and clear incident escalation protocols—with transparent weekly reporting.",
      pillars: [
        {
          code: "01 // VOICE & TELEPHONY",
          name: "Cloud Voice & Omnichannel Routing",
          status: "Operational",
          redundancy: "Dual-ISP Failover · Priority Answer Targets",
          detail:
            "Direct integration with your cloud telephony and helpdesk stack, backed by redundant fiber connectivity and masked payment-handling protocols.",
        },
        {
          code: "02 // WORKSPACE & ACCESS",
          name: "Locked Workstations & Identity Controls",
          status: "Operational",
          redundancy: "SSO / MFA · IP-Allowlisted Access",
          detail:
            "Managed company workstations operating inside client VDI, VPN, or SAML SSO sessions with disabled USB ports and blocked local file exports.",
        },
        {
          code: "03 // FINANCE & ACCOUNTANCY",
          name: "Global Finance & Specialized Accountancy Ledgers",
          status: "Operational",
          redundancy: "GDPR & Privacy Controls · Dual-Review Working Papers",
          detail:
            "Dedicated AP/AR reconciliation, international bookkeeping, and specialized UK statutory/MTD workflows running natively inside client cloud ledgers with zero local document storage.",
        },
        {
          code: "04 // QA & REPORTING",
          name: "Weekly Calibration & Quality Reviews",
          status: "Operational",
          redundancy: "95%+ QA Benchmark · Weekly Client Syncs",
          detail:
            "Structured weekly QA scorecards, schedule adherence tracking, and documented shift handover logs keeping delivery transparent across every shift.",
        },
      ],
      continuityWindows: [
        {
          window: "00:00 – 08:00 UTC",
          coverage: "APAC & Gulf Primary Window",
          sla: "Live Tier-1/2 Support + Overnight US Coverage",
        },
        {
          window: "08:00 – 16:00 UTC",
          coverage: "UK & EMEA Business Window",
          sla: "UK Accountancy, Fintech & Omnichannel Care",
        },
        {
          window: "16:00 – 24:00 UTC",
          coverage: "Americas Business Window",
          sla: "North American Voice, Outbound SDR & SaaS Support",
        },
      ],
      escalationTiers: [
        {
          severity: "P1 // CRITICAL",
          scope: "Queue outage, connectivity disruption, or suspected security issue",
          ackSla: "< 15 minutes",
          remediation: "Immediate backup failover activation & direct client lead notice",
        },
        {
          severity: "P2 // HIGH",
          scope: "Unexpected >35% volume spike or localized carrier slowdown",
          ackSla: "< 30 minutes",
          remediation: "Secondary ISP routing + cross-trained reserve staff reallocation",
        },
        {
          severity: "P3 // STANDARD",
          scope: "Workflow update, macro adjustment, or tool permission request",
          ackSla: "< 4 hours",
          remediation: "QA Lead calibration update & shift-wide brief within 24 hours",
        },
      ],
    } satisfies StatusPagePayload,
  },
  {
    key: "tools.roiEstimator",
    label: "ROI Cost Calculator & Practice Benchmarks",
    category: "tools",
    payload: {
      eyebrow: "Cost & Margin Modeler",
      headline: "Compare local fully-loaded hiring against dedicated Aura teams.",
      subtext:
        "Estimate employer taxes, benefits, overhead, night-shift differentials, and multi-shift staffing costs across USD, GBP, EUR, CAD, AUD, and AED.",
      practiceRatesUsd: {
        "customer-experience": 1850,
        "lead-generation": 2100,
        "technical-support": 2450,
        "back-office-operations": 1750,
        "finance-operations": 2250,
        "hr-business-support": 1950,
        "digital-creative": 2350,
        "uk-accountancy": 2200,
      },
      ukAccountancyRateGbp: 1750,
      ukAccountancyHourlyChargeOutGbp: 75,
    } satisfies RoiEstimatorPagePayload,
  },
  {
    key: "archives.pages",
    label: "Industries, Case Studies & Blog Headers",
    category: "archives",
    payload: {
      industriesEyebrow: "Specialized Sectors",
      industriesHeadline: "Dedicated workflows tailored to regulated industries.",
      industriesSubtext:
        "Domain-trained outsourcing teams matched to the software, compliance rules, and customer expectations of your sector.",
      caseStudiesEyebrow: "Client Outcomes",
      caseStudiesHeadline: "Practical results across live customer & back-office programs.",
      caseStudiesSubtext:
        "See how dedicated Aura teams clear ticket backlogs, speed up response times, and lower operating overhead.",
      blogEyebrow: "Operational Insights",
      blogHeadline: "Field notes on global customer operations, QA governance, and scale.",
      blogSubtext:
        "Practical guides written by the operations leads running Aura Connect's dedicated support, technical, finance, and back-office teams worldwide.",
    } satisfies ArchivesPagesPayload,
  },
  {
    key: "legal.pages",
    label: "Legal Pages (Privacy Policy, Terms & Conditions, Cookie Policy)",
    category: "legal",
    payload: {
      privacy: {
        eyebrow: "Legal & Data Protection",
        title: "Privacy Policy",
        effectiveDate: "January 1, 2026",
        lastUpdated: "December 18, 2026",
        summary:
          "Aura Connect BPO respects the privacy of website visitors, prospective global clients, job applicants, and end-customers whose data we process under contract. This policy explains what information we collect, how we safeguard it across borders, and the privacy rights available to you.",
        sections: [
          {
            heading: "1. Scope & Role Distinction (Controller vs. Processor)",
            body: [
              "This Privacy Policy applies to personal information collected through the Aura Connect BPO website, inquiry forms, interactive planning tools, recruitment applications, and direct business communications ('Website Data'). For Website Data, Aura Connect BPO acts as the Data Controller.",
              "When Aura Connect BPO delivers outsourced customer support, technical helpdesk, finance, accountancy, or back-office operations on behalf of our corporate clients ('Client Operations Data'), we act strictly as a Data Processor (or Service Provider under CCPA/CPRA). Client Operations Data is governed exclusively by each client's signed Master Services Agreement (MSA), Mutual Non-Disclosure Agreement (NDA), and Data Processing Addendum (DPA)—never used for our own marketing or shared with unrelated parties.",
            ],
          },
          {
            heading: "2. Information We Collect",
            body: [
              "Business & Proposal Inquiries: When you submit a contact or scoping form, we collect your name, work email address, company name, role, operational requirements, and any details you choose to include in your brief.",
              "Careers & Recruitment Applications: When you apply for an open position, we collect your name, contact details, resume/CV, portfolio or LinkedIn link, work history, timezone availability, and screening answers solely to evaluate your candidacy.",
              "Technical & Usage Information: Standard server logs (such as IP address, browser type, device category, pages visited, and timestamps) are processed to maintain website reliability, prevent abuse, and improve page performance.",
            ],
          },
          {
            heading: "3. How We Use Personal Information",
            body: [
              "We process Website Data strictly for legitimate business and operational purposes: responding to client scoping briefs and proposals; reviewing and communicating with job candidates; delivering requested security or compliance documentation; maintaining website security and uptime; and fulfilling legal or regulatory obligations.",
              "Aura Connect BPO never sells personal information, never rents prospect lists, and never uses confidential client or candidate submissions to train public artificial intelligence models.",
            ],
          },
          {
            heading: "4. International Data Transfers & Safeguards",
            body: [
              "Because Aura Connect BPO serves organizations worldwide across North America, Europe, the United Kingdom, the Middle East, and Asia-Pacific, personal information may be accessed by authorized team members across jurisdictions.",
              "Where required by applicable law—including the EU GDPR, UK GDPR, Swiss FADP, or international data transfer rules—we rely on recognized transfer safeguards including Standard Contractual Clauses (SCCs), the UK International Data Transfer Addendum (IDTA), encrypted transit (TLS 1.3), role-based access controls, and strict confidentiality agreements.",
            ],
          },
          {
            heading: "5. Data Security & Retention",
            body: [
              "We maintain technical and organizational safeguards aligned with ISO 27001 principles, including clean-desk floor policies, managed locked workstations, enforced SSO/MFA, disabled local exports, and staff background verification.",
              "We retain Website Data only for as long as necessary to fulfill the purpose collected—for example, active business correspondence, legal recordkeeping, or up to 12 months for recruitment talent pools unless you request earlier deletion.",
            ],
          },
          {
            heading: "6. Sub-Processors & Trusted Service Providers",
            body: [
              "We use vetted infrastructure providers for secure cloud hosting, managed PostgreSQL database storage, media delivery, and transactional email notifications. Each provider is bound by contractual confidentiality and data protection obligations and may only process data on our documented instructions.",
            ],
          },
          {
            heading: "7. Your Global Privacy Rights",
            body: [
              "Depending on your jurisdiction (including the EEA, UK, California/US states, Canada, UAE, and APAC privacy regimes), you may have the right to request access to your personal data, correct inaccurate information, request deletion, restrict or object to processing, withdraw consent, or request data portability.",
              "To exercise any privacy right or ask questions about our data practices, email contact@auraconnectbpo.com or write to Aura Connect BPO, First Floor, Plaza No. 80, Block Y, Phase 3, DHA Lahore Cantt. We respond to verified requests within 30 calendar days.",
            ],
          },
        ],
      },
      terms: {
        eyebrow: "Legal & Commercial Governance",
        title: "Terms & Conditions",
        effectiveDate: "January 1, 2026",
        lastUpdated: "December 18, 2026",
        summary:
          "These Terms & Conditions govern your access to and use of the Aura Connect BPO website, operational planning calculators, and published resources. Commercial outsourcing engagements are governed separately by a mutually executed Master Services Agreement (MSA) and Statement of Work (SOW).",
        sections: [
          {
            heading: "1. Acceptance of Terms & Scope",
            body: [
              "By accessing or using this website, submitting an inquiry, or using any interactive planning calculator provided by Aura Connect BPO ('Aura', 'we', 'us'), you agree to comply with these Terms & Conditions and all applicable laws. If you are accessing the site on behalf of a business entity, you represent that you have authority to bind that organization.",
              "These Website Terms govern website browsing and pre-contractual communications only. All live Business Process Outsourcing (BPO), dedicated staffing, shared operations, technical support, accountancy, or project-based engagements take effect solely upon execution of a formal Master Services Agreement (MSA), Statement of Work (SOW), Mutual Non-Disclosure Agreement (NDA), and Data Processing Addendum (DPA).",
            ],
          },
          {
            heading: "2. Service Descriptions, Benchmarks & Interactive Calculators",
            body: [
              "Our website includes interactive planning tools—such as the Cost & ROI Modeler, Erlang-C Workforce Capacity Planner, Security Readiness Checklist, and Service Availability Calculator—designed to help global operations leaders evaluate staffing scenarios.",
              "All outputs, benchmark percentages, turnaround targets, and cost comparisons shown on this website are illustrative planning estimates based on standard operational assumptions. They do not constitute a binding commercial offer, guaranteed pricing, legal or tax advice, or contractual Service Level Agreement (SLA). Final staffing counts, hourly or monthly fees, coverage schedules, and binding KPIs are confirmed exclusively inside a signed SOW.",
            ],
          },
          {
            heading: "3. Confidentiality of Submitted Operational Briefs",
            body: [
              "Information submitted through our Contact, Scoping, or Proposal forms is treated as confidential pre-contractual business information and accessed only by authorized Aura operations and solutions personnel evaluating your request.",
              "Before sharing regulated personal data, customer ticket exports, financial ledgers, or proprietary SOPs, we recommend executing our standard Mutual NDA. Do not submit payment card numbers, health records (PHI), or sensitive third-party customer credentials through public website forms.",
            ],
          },
          {
            heading: "4. Intellectual Property Rights",
            body: [
              "All website design, typography, graphics, interactive code, written guides, logos, and branding displayed on this site are the exclusive intellectual property of Aura Connect BPO or its licensors and are protected by international copyright and trademark laws.",
              "You may view, download, or print single copies of public pages strictly for internal vendor evaluation. You may not copy, scrape, republish, reverse-engineer, or commercially exploit our website content or calculators without prior written consent. Under a signed BPO client agreement, custom client deliverables and work product created exclusively for a client are assigned according to the IP terms of that MSA.",
            ],
          },
          {
            heading: "5. Acceptable Use & Platform Security",
            body: [
              "You agree not to misuse this website, submit fraudulent inquiries or spam, attempt unauthorized access to administrative portals or APIs, probe infrastructure security without written permission, or introduce malicious code or automated scraping bots that degrade site availability.",
            ],
          },
          {
            heading: "6. Third-Party Links & Integrations",
            body: [
              "This website may reference third-party enterprise software platforms (such as cloud CRMs, helpdesks, telephony providers, or cloud accounting suites) solely to describe operational compatibility. All third-party trademarks belong to their respective owners and do not imply endorsement or joint venture.",
            ],
          },
          {
            heading: "7. Disclaimers & Limitation of Liability",
            body: [
              "This website and its planning tools are provided on an 'as is' and 'as available' basis without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, or uninterrupted availability.",
              "To the maximum extent permitted by applicable law, Aura Connect BPO shall not be liable for any indirect, incidental, consequential, special, or punitive damages—including lost profits, lost data, or business interruption—arising from your use of or reliance upon this website. Liability governing paid client outsourcing programs is addressed exclusively within each client's executed MSA.",
            ],
          },
          {
            heading: "8. Governing Law, Updates & Contact",
            body: [
              "We may update these Terms & Conditions periodically to reflect operational, legal, or regulatory developments. The 'Last Updated' date at the top of this page indicates the current revision, and continued use of the site constitutes acceptance of updated terms.",
              "Questions regarding these Terms & Conditions, vendor procurement, or enterprise MSA templates may be directed to contact@auraconnectbpo.com or Aura Connect BPO, First Floor, Plaza No. 80, Block Y, Phase 3, DHA Lahore Cantt.",
            ],
          },
        ],
      },
      cookies: {
        eyebrow: "Browser Privacy & Preferences",
        title: "Cookie Policy",
        effectiveDate: "January 1, 2026",
        lastUpdated: "December 18, 2026",
        summary:
          "This Cookie Policy explains how Aura Connect BPO uses cookies and similar browser storage technologies to keep our website fast, secure, and functional without intrusive cross-site advertising trackers.",
        sections: [
          {
            heading: "1. What Are Cookies & Local Storage?",
            body: [
              "Cookies are small text files placed on your device by a website when you visit. Modern web applications also use browser local storage to remember lightweight interface states—such as calculator inputs or interactive preferences—without sending personal data to external advertising networks.",
            ],
          },
          {
            heading: "2. Categories of Cookies We Use",
            body: [
              "Strictly Necessary Cookies: Required for core website security, form submission protection, session integrity, and reliable routing across pages. These cannot be disabled through site preferences because the site relies on them to function safely.",
              "Functional & Preference Storage: Used locally in your browser to remember non-sensitive interface states—for example, selected currency inside our ROI Cost Modeler, Erlang-C calculator inputs, or interactive studio settings.",
              "No Invasive Ad Tracking: Aura Connect BPO does not sell browsing profiles to third-party data brokers or deploy intrusive behavioral ad-retargeting networks across our website.",
            ],
          },
          {
            heading: "3. Managing or Clearing Cookies",
            body: [
              "You can control, block, or clear cookies and browser storage at any time through your browser settings (Chrome, Safari, Firefox, Edge, or Brave). Blocking strictly necessary cookies may impact interactive forms or session continuity.",
            ],
          },
          {
            heading: "4. Policy Updates & Contact",
            body: [
              "If we introduce optional analytics or additional cookie categories in the future, we will update this Cookie Policy before activation and provide appropriate consent controls where required by GDPR, ePrivacy, or regional laws.",
              "For cookie or browser privacy inquiries, email contact@auraconnectbpo.com.",
            ],
          },
        ],
      },
    } satisfies LegalPagesPayload,
  },
  {
    key: "site.global",
    label: "Global Brand & Footer Settings",
    category: "global",
    payload: {
      brandName: "aura",
      tagline: "Global BPO & Dedicated Customer Operations Partner",
      footerSummary:
        "Dedicated customer care teams, technical helpdesks, finance & accountancy specialists, and back-office operations built for growing global brands.",
      systemStatusText: "Operations Status: All Shifts Active",
      contactEmail: "contact@auraconnectbpo.com",
    } satisfies SiteGlobalPayload,
  },
  {
    key: "site.settings",
    label: "Site Visibility, Logo, Theme, Contacts & WhatsApp",
    category: "global",
    payload: {
      branding: {
        logoLightUrl: "/logo/logo-primary.svg",
        logoDarkUrl: "/logo/logo-light.svg",
        logoAlt: "Aura Connect",
        headerLogoHeightPx: 40,
        footerLogoHeightPx: 44,
        headerLogoAlign: "left",
        footerLogoAlign: "left",
      },
      whatsapp: {
        enabled: false,
        position: "right",
        phoneNumber: "",
        prefillMessage:
          "Hi Aura Connect, we would like to discuss building a dedicated team.",
        tooltipLabel: "Chat on WhatsApp",
      },
      contacts: [
        {
          id: "c-email",
          kind: "email",
          label: "Contact Email",
          value: "contact@auraconnectbpo.com",
        },
        {
          id: "c-address",
          kind: "address",
          label: "Office Address",
          value: "First Floor, Plaza No. 80, Block Y, Phase 3, DHA Lahore Cantt",
        },
        {
          id: "c-hours",
          kind: "hours",
          label: "Response Window",
          value: "Within 1 business day (24/7 global coverage)",
        },
      ],
      socials: [],
      theme: {
        forestColor: "#0F1523",
        forestSurfaceColor: "#182238",
        primaryColor: "#17ACBA",
        primaryHoverColor: "#149DA9",
        backgroundColor: "#FFFFFF",
      },
      visibility: {
        pages: {
          about: true,
          services: true,
          industries: true,
          caseStudies: true,
          blog: true,
          careers: true,
          security: true,
          contact: true,
          play: true,
          capacityPlanner: true,
          status: true,
          privacy: true,
          terms: true,
          cookies: true,
        },
        heroVariant: "v1",
        homeSections: {
          hero: true,
          logoCloud: true,
          about: true,
          services: true,
          howItWorks: true,
          industries: true,
          engagementModels: true,
          team: true,
          testimonials: true,
          faqs: true,
          cta: true,
        },
        aboutSections: {
          hero: true,
          clients: true,
          mission: true,
          metrics: true,
          delivery: true,
          principles: true,
          team: true,
          testimonials: true,
          faqs: true,
          cta: true,
        },
        servicesSections: {
          hero: true,
          catalog: true,
          delivery: true,
          deployment: true,
          faq: true,
          estimator: true,
          cta: true,
        },
        careersSections: {
          hero: true,
          jobBoard: true,
          academy: true,
          standards: true,
        },
        statusSections: {
          pillars: true,
          slaCalculator: true,
          shiftsAndEscalation: true,
        },
        securitySections: {
          frameworks: true,
          trustAudit: true,
          controls: true,
          faqs: true,
        },
      },
    } satisfies SiteSettingsPayload,
  },
];
