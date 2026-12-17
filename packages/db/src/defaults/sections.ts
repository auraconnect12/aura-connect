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
  };
}

export const DEFAULT_SITE_SECTIONS: SiteSectionDefault[] = [
  {
    key: "home.hero",
    label: "Home Hero Banner",
    category: "home",
    payload: {
      eyebrow: "Dedicated BPO & 24/7 Customer Support Outsourcing",
      headline: "Scale your operations. Deliver world-class support.",
      subtext:
        "Dedicated multilingual customer care teams, technical helpdesks, and back-office specialists built around your brand standards and SLAs.",
      trustLine: "24/7 Global Delivery • 99.4% Audited SLA • SOC-2 & ISO 27001 Certified",
      ctaLabel: "Get a Proposal",
      backgroundImage: "/hero-6.png",
    } satisfies HomeHeroPayload,
  },
  {
    key: "home.logoCloud",
    label: "Home Logo Cloud & Client Strip",
    category: "home",
    payload: {
      cardHeadline: "Trusted by leading teams & enterprise brands worldwide",
      cardDescription:
        "Delivering 24/7 mission-critical customer operations, technical helpdesk, and verified enterprise compliance.",
      cardCtaLabel: "View client outcomes",
      cardCtaHref: "/case-studies",
      aboutStripHeading:
        "Trusted by operations leaders at high-growth and enterprise brands",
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
        "Aura builds full-time multilingual support teams, hands-on QA leadership, and structured back-office operations—helping growing companies deliver responsive 24/7 customer care while reducing operating costs by up to 40%.",
      statValue: "40%",
      statDescription: "Average operating cost savings compared to in-house hiring.",
      bottomSummary:
        "Over 10M+ customer conversations resolved every year with a 98.4% CSAT average and a 45-second first-response target.",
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
        "In two structured weeks, Aura recruits, trains, and launches your dedicated support team inside your existing tools with zero disruption.",
      ctaLabel: "Schedule an Onboarding Briefing",
      steps: [
        {
          step: "Step 1",
          title: "Discovery & Workflow Audit",
          description:
            "We review your ticket volumes, handle times, SLA targets, and escalation rules, aligning directly with your existing CRM, helpdesk, and voice systems.",
        },
        {
          step: "Step 2",
          title: "Hiring & Brand Immersion",
          description:
            "We select domain-matched specialists and train them thoroughly on your brand voice, product knowledge base, policies, and customer escalation paths.",
        },
        {
          step: "Step 3",
          title: "Sandbox Testing & QA Sign-Off",
          description:
            "Every specialist completes graded mock calls, chat drills, and supervised shadow queues—hitting a 99% quality benchmark before answering live customers.",
        },
        {
          step: "Step 4",
          title: "24/7 Launch & Weekly Reviews",
          description:
            "Your team goes live under clear contractual SLAs with a dedicated Team Lead, weekly QA calibration calls, and easy headcount scaling as demand grows.",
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
        "Get faster resolutions, happier customers, and a dedicated BPO team that protects your brand voice at every stage of growth.",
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
        "Specialized customer experience, technical support, UK accountancy, and back-office delivery practices.",
      industriesEyebrow: "Specialized Sectors",
      industriesHeadline: "Precision operations built for high-stakes industries",
      industriesSubtext:
        "With Aura, specialized domain workflows, enterprise compliance, and dedicated team governance are unified under one accountable operations standard.",
      industriesCommandLabel: "Aura Operations Command",
      engagementEyebrow: "Engagement Models",
      engagementHeadline: "Flexible staffing models built around your volume.",
      engagementSubtext:
        "From 100% dedicated brand teams to shared after-hours queues and fixed-scope projects, pick the outsourcing model that fits your budget.",
      teamEyebrow: "Operations Leadership",
      teamHeadline: "Led by seasoned operators who know the floor.",
      teamSubtext:
        "Our delivery directors and QA leaders bring decades of hands-on experience running high-volume customer care and technical support teams.",
      testimonialsEyebrow: "Client Stories",
      testimonialsHeadline: "Trusted by operations leaders around the world.",
      testimonialsSubtext:
        "See how fast-growing fintech, SaaS, healthcare, and e-commerce brands clear backlogs, hold strict SLAs, and raise customer satisfaction with Aura.",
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
          hook: "100% full-time specialists tailored exclusively to your brand.",
          description:
            "Built for growing businesses and established enterprises that need full brand immersion, direct helpdesk workflows, and hands-on team leadership.",
          specs: [
            { label: "Commitment", value: "100% Dedicated FTEs" },
            { label: "Management", value: "Dedicated Team Lead & QA Coach" },
            { label: "Integration", value: "Native CRM & Helpdesk" },
            { label: "Structure", value: "Predictable monthly retainer" },
            { label: "Ramp-Up Time", value: "14 days to go-live" },
          ],
          highlights: [
            "Zero client-sharing — agents work exclusively for your brand",
            "Weekly QA reviews & clear executive performance scorecards",
            "Flexible growth: add +5 to +50 specialists as volume grows",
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
            "Contractual sub-60s live response SLAs across channels",
            "Pay only for active support hours and resolved queues",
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
            { label: "Scope", value: "Clear SOW & accuracy targets" },
            { label: "Deliverables", value: "Verified data & process docs" },
            { label: "Structure", value: "Fixed-scope milestone billing" },
            { label: "Duration", value: "2 to 12 week engagements" },
          ],
          highlights: [
            "Zero multi-quarter commitment or ongoing overhead",
            "Supervised by seasoned Quality Assurance & project leads",
            "Transition smoothly into an ongoing team after completion",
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
        "Straightforward details on onboarding timelines, quality governance, data security, and flexible outsourcing contracts.",
      ctaCardTitle: "Need a custom team plan or cost estimate?",
      ctaCardDescription:
        "Talk directly with one of our solutions directors—most inquiries receive a clear tailored response within one business day.",
      ctaPrimaryLabel: "Speak with Solutions",
      ctaSecondaryLabel: "Review Security Controls",
      items: [
        {
          id: "faq-launch",
          category: "Onboarding",
          question: "How quickly can Aura launch a dedicated customer support team?",
          answer:
            "Most dedicated teams launch within 14 business days of scope approval. Days 1–3 cover ticket audits and SLA mapping, days 4–8 handle recruiting and secure system access, days 9–12 run brand immersion and supervised shadow queues, and day 14 marks full live coverage.",
        },
        {
          id: "faq-workflows",
          category: "Operations",
          question: "Will your specialists work inside our existing CRM and helpdesk?",
          answer:
            "Yes. Our agents work directly inside your current helpdesk, CRM, phone system, and internal documentation using role-based access—so you keep complete visibility without migrating tools or rebuilding processes.",
        },
        {
          id: "faq-governance",
          category: "Governance",
          question: "How do you manage quality assurance (QA) and weekly SLA reporting?",
          answer:
            "Every team is supported by a dedicated Team Lead and an assigned QA Coach who audit real calls, chats, and tickets every week against your brand scorecard. You receive clear weekly dashboards tracking CSAT, first-response time, and first-contact resolution.",
        },
        {
          id: "faq-security",
          category: "Security",
          question: "What security and compliance frameworks protect customer data?",
          answer:
            "Our global delivery centers operate under SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 controls. Every floor enforces paperless clean-desk rules, disabled local downloads, hardware-key MFA/SSO, and full staff background checks.",
        },
        {
          id: "faq-commercial",
          category: "Commercial",
          question: "What are the minimum team sizes and seasonal scaling options?",
          answer:
            "Dedicated teams start at 3 full-time specialists (FTE) on predictable monthly retainers. For holiday spikes, product launches, or weekend peaks, you can add flexible shared or seasonal coverage without long-term lock-in.",
        },
        {
          id: "faq-multilingual",
          category: "Coverage",
          question: "Can we combine 24/7 multilingual support with back-office work?",
          answer:
            "Yes. Many clients unify omnichannel customer care, Tier-1/2 technical troubleshooting, and back-office tasks like KYC verification or billing audits under one delivery lead and consolidated SLA scorecard.",
        },
        {
          id: "faq-tone",
          category: "Onboarding",
          question: "How do you keep outsourced agents aligned with our brand voice?",
          answer:
            "We take an agent-first approach—investing in thorough training, clear career paths, and dedicated brand teams rather than shared call floors. Every agent must pass graded brand-voice simulations with your managers before taking live queues.",
        },
      ],
    } satisfies HomeFaqsPayload,
  },
  {
    key: "about.hero",
    label: "About Page Hero",
    category: "about",
    payload: {
      pillLabel: "About Aura",
      headline: "Real people, trained and backed for enterprise scale.",
      subtext:
        "Aura builds dedicated customer support and back-office teams for companies that refuse to trade empathy for volume. Trained specialists, honest QA reporting, and accountable delivery aligned across global timezones.",
      imageUrl:
        "https://images.unsplash.com/photo-1573164574572-cb89e39749b4?auto=format&fit=crop&w=1000&q=80",
      primaryCta: "Book an Executive Briefing",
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
        "Aura started with a straightforward conviction: outsourcing breaks down when agents are spread across five brands, coached poorly, and treated like interchangeable seats. We built an agent-first BPO model centered on dedicated teams, active QA coaching, and one accountable delivery leader per partner.",
      storyImage:
        "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80",
      principles: [
        {
          number: "01",
          title: "Dedicated teams, never shared floors",
          detail:
            "Your customers speak with named specialists trained exclusively on your products, policies, and tone of voice.",
        },
        {
          number: "02",
          title: "Agent-first training & weekly QA",
          detail:
            "Happy, well-supported specialists deliver better CSAT. Weekly coaching and joint scorecard reviews keep quality steady at scale.",
        },
        {
          number: "03",
          title: "Clear reporting you can verify",
          detail:
            "Weekly SLA dashboards, transparent billing, and one senior delivery lead responsible for your daily results.",
        },
      ],
      metricsEyebrow: "Operational Track Record",
      metricsHeadline: "Measured in real tickets, audited every week.",
      metricsSubtext:
        "Every number below comes from live client SLA scorecards and weekly calibration reviews—not rough marketing estimates.",
      ledgerMetrics: [
        { value: "10M+", label: "Customer inquiries resolved every year" },
        { value: "99.4%", label: "Audited SLA adherence across dedicated teams" },
        { value: "24/7", label: "Continuous timezone coverage across Americas, EMEA & APAC shifts" },
        { value: "14 Days", label: "Typical launch time from scope sign-off to go-live" },
      ],
      valuesHeadline: "Guided by clear standards, proven on the floor",
      valuesSubtext:
        "Three everyday commitments shape how we hire, train, and support every client operation.",
      valuesImage:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      valuesList: [
        {
          title: "Honesty in Every Report",
          description:
            "We share real queue data—good weeks and tough weeks alike—so we can fix root causes early and build lasting client trust.",
        },
        {
          title: "Invested Frontline People",
          description:
            "We pair strong hiring, fair pay, and structured career growth with disciplined workflows so experienced agents stay on your account long-term.",
        },
        {
          title: "Security Without Shortcuts",
          description:
            "Protecting customer privacy comes first, backed by SOC-2 Type II audits, clean-desk delivery centers, and strict role-based access.",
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
        "Eight specialized outsourcing practices—from 24/7 omnichannel customer care and technical support to UK accountancy, finance, back-office, HR, and creative operations.",
      primaryCta: "Scope a Dedicated Team",
      secondaryCta: "Browse 8 Services",
      heroImage:
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
      benchmarks: [
        { value: "08", label: "Core BPO Service Lines" },
        { value: "14 Days", label: "Standard Team Launch" },
        { value: "99.4%", label: "Audited SLA Adherence" },
        { value: "24/7/365", label: "Follow-the-Sun Coverage" },
      ],
      governanceEyebrow: "Operational Governance",
      governanceHeadline: "Structured to pass enterprise review from week one.",
      governanceSubtext:
        "Adding agents alone never fixes a broken queue. Every Aura service line comes with dedicated team leadership, live SLA tracking, and weekly QA coaching.",
      governancePillars: [
        {
          number: "01",
          title: "Brand & SOP Training",
          description:
            "Dedicated trainers turn your internal guides into clear workflows, tone examples, and escalation trees before agents touch live tickets.",
        },
        {
          number: "02",
          title: "Weekly Joint QA Calibration",
          description:
            "Real calls, chats, and back-office cases are scored weekly alongside your managers so accuracy and empathy never slip.",
        },
        {
          number: "03",
          title: "Native Tool Integration",
          description:
            "Zero disruptive software migrations. Our specialists plug right into your approved CRM, ticketing platform, and internal runbooks.",
        },
        {
          number: "04",
          title: "Audited Security Controls",
          description:
            "Paperless clean-desk operations, SSO/MFA login policies, and verified SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 safeguards.",
        },
      ],
      deploymentEyebrow: "14-Day Launch Plan",
      deploymentHeadline: "From signed scope to live SLA coverage in two weeks.",
      deploymentSubtext:
        "A practical, step-by-step onboarding sprint keeps handoffs smooth before your dedicated team enters production.",
      deploymentStages: [
        {
          window: "Days 01–03",
          title: "Workflow & SLA Audit",
          description:
            "Review ticket history, peak-hour volume curves, handle-time targets, and clear escalation paths.",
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
            "Full shift coverage goes live with daily volume updates and weekly performance reviews with your lead.",
        },
      ],
    } satisfies ServicesPagePayload,
  },
  {
    key: "contact.page",
    label: "Contact Hero, SLA Desk & Hubs",
    category: "contact",
    payload: {
      eyebrow: "Contact Operations",
      headline: "Speak directly with our solutions directors.",
      subtext:
        "No endless phone trees or generic sales scripts. Every operational inquiry goes straight to a senior delivery leader.",
      phoneDisplay: "",
      emailDisplay: "contact@auraconnectbpo.com",
      slaTargetText: "< 24 Hours (Executive Response Target)",
      nextSteps: [
        {
          step: "01",
          title: "Direct Lead Review",
          detail:
            "Your brief goes straight to a senior solutions director who understands your industry and channels.",
        },
        {
          step: "02",
          title: "30-Minute Scope Call",
          detail:
            "We review your ticket volumes, shift hours, language mix, and SLA priorities in one focused conversation.",
        },
        {
          step: "03",
          title: "24-Hour Team Proposal",
          detail:
            "Receive a clear staffing plan, QA governance summary, launch timeline, and transparent monthly pricing.",
        },
      ],
      hubsEyebrow: "Global Shift Coverage",
      hubsHeadline: "Continuous coverage aligned to your business hours.",
      hubsSubtext:
        "Dedicated teams operating across Americas, UK/EMEA, and APAC timezones for seamless 24/7 SLA continuity.",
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
      seatTiers: ["3–5 FTE", "6–15 FTE", "16–50 FTE", "50+ Enterprise"],
      coverageModes: [
        "Business Hours (8/5)",
        "Extended (16/5)",
        "24/7 Follow-the-Sun",
      ],
      careerHubs: [
        "Remote",
        "UK & EMEA",
        "Americas",
        "APAC & Gulf",
      ],
      careerRoles: [
        "Customer Experience Specialist",
        "Technical Support Engineer",
        "Outbound SDR Associate",
        "QA & Training Coach",
        "Operations Team Lead",
      ],
      generalTopics: [
        "Executive Briefing",
        "Compliance & Security Packet",
        "Privacy, Terms & Cookies",
        "Press & Media",
        "Strategic Partnership",
      ],
      submitButtonLabel: "Submit Operational Brief",
      thankYouTitle: "We have received your operations inquiry.",
      thankYouMessage:
        "Thank you for reaching out to Aura. A senior solutions director is reviewing your scope and will respond within one business day.",
      thankYouEmailSubject: "Thank you for contacting Aura Operations",
      notifyRecipientOverride: "",
    } satisfies ContactFormPayload,
  },
  {
    key: "security.page",
    label: "Security & Compliance Page",
    category: "security",
    payload: {
      eyebrow: "Trust & Governance",
      headline: "Enterprise data security built to clear strict reviews fast.",
      subtext:
        "Audited SOC-2 Type II, ISO 27001, HIPAA, and PCI-DSS Level 1 safeguards enforced across every physical delivery center, workstation, and shift handover.",
      primaryCta: "Request Compliance Packet",
      certifications: [
        {
          code: "SOC-2 TYPE II",
          scope: "Security, Availability & Confidentiality",
          cadence: "Audited semi-annually across operations",
          detail:
            "Independent attestation covering role-based access controls, incident response workflows, and operational change tracking.",
        },
        {
          code: "ISO 27001:2022",
          scope: "Information Security Management",
          cadence: "Certified global ISMS framework",
          detail:
            "Formal risk management, encrypted communication channels, and audited physical and logical access policies.",
        },
        {
          code: "HIPAA & HITECH",
          scope: "Protected Health Information (PHI)",
          cadence: "Annual compliance & BAA execution",
          detail:
            "Signed Business Associate Agreements, isolated patient-care workstations, and mandatory annual privacy training.",
        },
        {
          code: "PCI-DSS LEVEL 1",
          scope: "Cardholder & Payment Handling",
          cadence: "Quarterly scans & annual attestation",
          detail:
            "Pause-and-resume payment masking, tokenized dispute handling, and strict paperless clean-desk enforcement.",
        },
      ],
      controls: [
        {
          number: "01 // PHYSICAL & CLEAN-DESK",
          title: "Clean-Desk Operations Governance",
          detail:
            "Badge-controlled operations floors, locked personal device policies, continuous audit logging, and zero-paper compliance rules.",
        },
        {
          number: "02 // ENDPOINT & NETWORK",
          title: "Locked Virtual Workspaces",
          detail:
            "Managed company workstations with disabled USB ports, blocked local downloads and screenshots, SSO/MFA login, and IP-allowlisted access.",
        },
        {
          number: "03 // CONTINUITY",
          title: "Multi-Region Shift Failover",
          detail:
            "Dual-carrier fiber internet, automatic backup power, and cross-regional shift continuity across Americas, UK/EMEA, and APAC hours.",
        },
      ],
      procurementFaqs: [
        {
          q: "Can Aura operate strictly inside our existing VPN, SSO, and virtual desktop environment?",
          a: "Yes. Every dedicated team can work natively inside your enterprise identity provider, Citrix/VDI workspace, or IP-restricted admin portal so raw customer data never resides on local Aura endpoints.",
        },
        {
          q: "Do you provide redacted SOC-2 Type II reports and penetration summaries before contract signing?",
          a: "Yes. Under mutual NDA, enterprise security and procurement committees receive our latest SOC-2 Type II bridge letter, ISO 27001 certificate, and annual network penetration executive summary within 24 hours.",
        },
        {
          q: "How are remote roles secured compared to on-site clean-desk teams?",
          a: "High-compliance financial (PCI-DSS) and clinical (HIPAA) queues run exclusively inside Aura's physical badge-restricted delivery wings. Eligible remote roles operate on locked company-managed hardware with hardware MFA and full endpoint telemetry.",
        },
        {
          q: "What happens if an operational hub experiences regional weather or ISP disruption?",
          a: "Because every core account has pre-mapped escalation SOPs across secondary hubs, traffic reroutes immediately to unaffected regional shifts under dual-ISP redundancy with zero interruption to contractual response SLAs.",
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
        "Join dedicated customer care specialists, Tier-2 engineers, QA coaches, and operations leads working across UK & EMEA, Americas, APAC & Gulf, and remote cohorts.",
      primaryCta: "Explore Open Positions",
      secondaryCta: "How We Hire",
      heroImage:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
      academyEyebrow: "Aura Academy",
      academyHeadline: "A clear trajectory from first queue to leadership.",
      academySubtext:
        "Ninety-four percent of our Team Leads and QA Coaches began on a frontline team. Promotion criteria are documented, metric-backed, and reviewed quarterly.",
      academyLevels: [
        {
          step: "01 // FOUNDATION",
          title: "Certified Specialist",
          timeframe: "Month 0 – 6",
          summary:
            "Three weeks of paid Aura Academy training covering client brand voice, product knowledge, and sandbox QA certification before touching a live customer queue.",
        },
        {
          step: "02 // MASTERY",
          title: "Senior / Subject Matter Expert",
          timeframe: "Month 6 – 12",
          summary:
            "Escalation tier ownership, macro authoring, and peer shadowing for incoming Academy cohorts with elevated KPI bonus eligibility.",
        },
        {
          step: "03 // GOVERNANCE",
          title: "QA & Training Coach",
          timeframe: "Year 1 – 2",
          summary:
            "Run weekly double-blind scorecard calibrations with partner operations directors and lead Academy onboarding classes across shifts.",
        },
        {
          step: "04 // LEADERSHIP",
          title: "Operations Team Lead",
          timeframe: "Year 2+",
          summary:
            "Direct 15–50 FTE client delivery teams across timezones, present weekly executive SLA reviews, and mentor future team leads.",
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
      eyebrow: "Workforce Engineering · Erlang-C",
      headline: "Erlang-C Capacity & Shift Planner.",
      subtext:
        "Model exact seated agents, shrinkage-adjusted FTEs, average speed of answer, and hourly staffing curves using genuine telecommunications Erlang-C queuing math.",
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
    label: "Operations Continuity & SLA Status",
    category: "tools",
    payload: {
      headline: "Operations continuity, SLA governance & redundancy standards.",
      subtext:
        "How Aura maintains continuous 24/7 customer operations, dual-carrier connectivity, and contractual SLA response guarantees—without black-box reporting.",
      pillars: [
        {
          code: "01 // VOICE & TELEPHONY",
          name: "Omnichannel Voice & SIP Trunking",
          status: "Operational",
          redundancy: "Dual-Carrier Failover · Sub-25s Answer Target",
          detail:
            "Direct cloud CCaaS integration (Genesys, Talkdesk, Amazon Connect, Aircall) with automatic carrier rerouting and zero-recording PCI pause-and-resume controls.",
        },
        {
          code: "02 // WORKSPACE & ACCESS",
          name: "Zero-Trust VDI & Identity Gateways",
          status: "Operational",
          redundancy: "SSO / FIDO2 MFA · IP-Allowlisted Tunnels",
          detail:
            "Hardware-locked thin clients and managed endpoints operating inside client Citrix/AWS WorkSpaces or SAML SSO sessions with disabled USB and clipboard export.",
        },
        {
          code: "03 // FINANCE & ACCOUNTANCY",
          name: "UK Accountancy & Back-Office Ledgers",
          status: "Operational",
          redundancy: "UK GDPR · Dual-Review Working Paper Control",
          detail:
            "Dedicated MTD VAT, FRS 102/105, CT600, SA100, and PAYE/RTI delivery operating natively inside client cloud ledgers with zero local document caching.",
        },
        {
          code: "04 // QA & TELEMETRY",
          name: "Weekly Calibration & SLA Reporting",
          status: "Operational",
          redundancy: "99.4% Audited Adherence · Weekly WBR Cadence",
          detail:
            "Double-blind QA scorecards, interval adherence tracking, and structured shift handover logs keeping SLA visibility transparent across every shift.",
        },
      ],
      continuityWindows: [
        {
          window: "00:00 – 08:00 UTC",
          coverage: "APAC & Gulf Primary Coverage",
          sla: "Live Tier-1/2 + Overnight US Overflow",
        },
        {
          window: "08:00 – 16:00 UTC",
          coverage: "UK & EMEA Business Window",
          sla: "UK Accountancy, Fintech & Multilingual CX",
        },
        {
          window: "16:00 – 24:00 UTC",
          coverage: "Americas Business Window",
          sla: "North American Voice, SDR & SaaS Escalations",
        },
      ],
      escalationTiers: [
        {
          severity: "P1 // CRITICAL",
          scope: "Queue outage, carrier disruption, or suspected security anomaly",
          ackSla: "< 15 minutes",
          remediation: "Immediate shift failover activation & executive client notice",
        },
        {
          severity: "P2 // HIGH",
          scope: "Unexpected >35% volume spike or localized ISP degradation",
          ackSla: "< 30 minutes",
          remediation: "Backup ISP switch + cross-trained reserve pod reallocation",
        },
        {
          severity: "P3 // STANDARD",
          scope: "Macro variance, workflow SOP clarification, or tooling permission request",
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
      eyebrow: "Unit Economics & ROI Modeler",
      headline: "Compare local fully-loaded hiring against dedicated Aura teams.",
      subtext:
        "Model statutory employer taxes, benefits, overhead, night-shift differentials, and concurrent coverage across USD, GBP, EUR, CAD, AUD, and AED.",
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
      industriesHeadline: "Dedicated workflows calibrated to regulated industries.",
      industriesSubtext:
        "Compliance-trained delivery pods tailored to the tooling, SLAs, and customer expectations of your sector.",
      caseStudiesEyebrow: "Verified Client Outcomes",
      caseStudiesHeadline: "Measured SLA performance across live BPO programs.",
      caseStudiesSubtext:
        "Explore audited resolution lifts, backlog turnarounds, and operating cost savings achieved with Aura teams.",
      blogEyebrow: "Operational Insights",
      blogHeadline: "Field notes on customer operations, QA governance, and global scale.",
      blogSubtext:
        "Practical playbooks authored by the operations directors running Aura's dedicated delivery teams across Americas, UK/EMEA, and APAC timezones.",
    } satisfies ArchivesPagesPayload,
  },
  {
    key: "site.global",
    label: "Global Brand & Footer Settings",
    category: "global",
    payload: {
      brandName: "aura",
      tagline: "Dedicated Customer Operations & Enterprise BPO",
      footerSummary:
        "Dedicated multilingual support teams, certified technical helpdesks, and back-office specialists delivering reliable 24/7 customer operations with 99.4% audited SLA adherence.",
      systemStatusText: "Operations Status: 99.98% Uptime",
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
          "Hi Aura Connect, we would like to discuss a dedicated BPO deployment.",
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
          label: "First-Response SLA",
          value: "Under 15 minutes during business coverage",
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
      },
    } satisfies SiteSettingsPayload,
  },
];
