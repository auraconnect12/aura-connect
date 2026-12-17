import {
  pgTable,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";

export interface ServiceWorkflowJson {
  number: string;
  title: string;
  description: string;
  slaTarget: string;
}

export interface ServicePodRoleJson {
  code: string;
  role: string;
  focus: string;
}

export interface ServiceImpactMetricJson {
  label: string;
  baseline: string;
  withAura: string;
}

export interface ServiceFaqJson {
  question: string;
  answer: string;
}

export interface IndustryMetricJson {
  value: string;
  label: string;
}

export interface IndustryWorkflowJson {
  title: string;
  detail: string;
  slaTarget: string;
}

export interface CaseStudyMetricJson {
  metric: string;
  before: string;
  after: string;
  delta: string;
}

export interface BlogSectionJson {
  heading: string;
  paragraphs: string[];
}

export interface ScreeningAnswerJson {
  question: string;
  answer: string;
}

export const siteSections = pgTable("site_sections", {
  key: text("key").primaryKey(),
  label: text("label").notNull(),
  category: text("category").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const services = pgTable("services", {
  id: text("id").primaryKey(),
  number: text("number").notNull(),
  category: text("category").notNull(),
  categoryLabel: text("category_label").notNull(),
  title: text("title").notNull(),
  tag: text("tag").notNull(),
  description: text("description").notNull(),
  image: text("image").notNull(),
  link: text("link").notNull(),
  contactHref: text("contact_href").notNull(),
  metricLabel: text("metric_label").notNull(),
  metricValue: text("metric_value").notNull(),
  slaSummary: text("sla_summary").notNull(),
  deliverables: jsonb("deliverables").$type<string[]>().notNull(),
  detailHeadline: text("detail_headline").notNull(),
  longDescription: text("long_description").notNull(),
  deploymentWindow: text("deployment_window").notNull(),
  coverageWindow: text("coverage_window").notNull(),
  workflows: jsonb("workflows").$type<ServiceWorkflowJson[]>().notNull(),
  podRoles: jsonb("pod_roles").$type<ServicePodRoleJson[]>().notNull(),
  impactMetrics: jsonb("impact_metrics")
    .$type<ServiceImpactMetricJson[]>()
    .notNull(),
  faqs: jsonb("faqs").$type<ServiceFaqJson[]>().notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  published: boolean("published").default(true).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const industries = pgTable("industries", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  number: text("number").notNull(),
  title: text("title").notNull(),
  tagline: text("tagline").notNull(),
  heroHeadline: text("hero_headline").notNull(),
  overview: text("overview").notNull(),
  complianceStandards: jsonb("compliance_standards")
    .$type<string[]>()
    .notNull(),
  keyMetrics: jsonb("key_metrics").$type<IndustryMetricJson[]>().notNull(),
  workflows: jsonb("workflows").$type<IndustryWorkflowJson[]>().notNull(),
  recommendedServices: jsonb("recommended_services")
    .$type<string[]>()
    .notNull(),
  deploymentWindow: text("deployment_window").notNull(),
  dotColor: text("dot_color").default("#17ACBA").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  published: boolean("published").default(true).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const caseStudies = pgTable("case_studies", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  number: text("number").notNull(),
  company: text("company").notNull(),
  industry: text("industry").notNull(),
  practice: text("practice").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  headlineStat: text("headline_stat").notNull(),
  headlineLabel: text("headline_label").notNull(),
  deploymentTime: text("deployment_time").notNull(),
  podSize: text("pod_size").notNull(),
  challenge: text("challenge").notNull(),
  solutionArchitecture: text("solution_architecture").notNull(),
  beforeAfterMetrics: jsonb("before_after_metrics")
    .$type<CaseStudyMetricJson[]>()
    .notNull(),
  quote: text("quote").notNull(),
  author: text("author").notNull(),
  role: text("role").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  published: boolean("published").default(true).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const blogPosts = pgTable("blog_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  status: text("status").default("published").notNull(),
  featured: boolean("featured").default(false).notNull(),
  excerpt: text("excerpt").notNull(),
  coverImage: text("cover_image").notNull(),
  readTimeMinutes: integer("read_time_minutes").default(5).notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  publishedAt: text("published_at").notNull(),
  keyTakeaways: jsonb("key_takeaways").$type<string[]>().notNull(),
  sections: jsonb("sections").$type<BlogSectionJson[]>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const jobs = pgTable("jobs", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  number: text("number").notNull(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  hub: text("hub").notNull(),
  workModel: text("work_model").notNull(),
  shift: text("shift").notNull(),
  experienceBand: text("experience_band").notNull(),
  employmentType: text("employment_type").notNull(),
  compensationRange: text("compensation_range").notNull(),
  status: text("status").default("published").notNull(),
  summary: text("summary").notNull(),
  overview: text("overview").notNull(),
  responsibilities: jsonb("responsibilities").$type<string[]>().notNull(),
  requirements: jsonb("requirements").$type<string[]>().notNull(),
  benefits: jsonb("benefits").$type<string[]>().notNull(),
  screeningQuestions: jsonb("screening_questions")
    .$type<string[]>()
    .notNull(),
  postedAt: text("posted_at").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const teamMembers = pgTable("team_members", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  specialty: text("specialty").notNull(),
  image: text("image").notNull(),
  linkedinUrl: text("linkedin_url").default("https://linkedin.com").notNull(),
  xUrl: text("x_url").default("https://x.com").notNull(),
  githubUrl: text("github_url").default("").notNull(),
  email: text("email").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  published: boolean("published").default(true).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const testimonials = pgTable("testimonials", {
  id: text("id").primaryKey(),
  rowGroup: integer("row_group").default(1).notNull(),
  quote: text("quote").notNull(),
  author: text("author").notNull(),
  role: text("role").notNull(),
  company: text("company").notNull(),
  avatar: text("avatar").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  published: boolean("published").default(true).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const jobApplications = pgTable("job_applications", {
  id: text("id").primaryKey(),
  referenceCode: text("reference_code").notNull(),
  jobSlug: text("job_slug").notNull(),
  jobTitle: text("job_title").notNull(),
  department: text("department").notNull(),
  hub: text("hub").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  currentCity: text("current_city").notNull(),
  yearsExperience: text("years_experience").notNull(),
  shiftPreference: text("shift_preference").notNull(),
  linkedinUrl: text("linkedin_url").default("").notNull(),
  resumeFileName: text("resume_file_name").notNull(),
  resumeMimeType: text("resume_mime_type").notNull(),
  resumeSizeBytes: integer("resume_size_bytes").notNull(),
  resumeUrl: text("resume_url").notNull(),
  screeningAnswers: jsonb("screening_answers")
    .$type<ScreeningAnswerJson[]>()
    .notNull(),
  notes: text("notes").default("").notNull(),
  status: text("status").default("New").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const contactLeads = pgTable("contact_leads", {
  id: text("id").primaryKey(),
  referenceCode: text("reference_code").notNull(),
  intent: text("intent").notNull(),
  fullName: text("full_name").notNull(),
  workEmail: text("work_email").notNull(),
  company: text("company").notNull(),
  roleTitle: text("role_title").default("").notNull(),
  serviceInterest: text("service_interest").default("").notNull(),
  engagementModel: text("engagement_model").default("").notNull(),
  estimatedSeats: text("estimated_seats").default("").notNull(),
  coverageWindow: text("coverage_window").default("").notNull(),
  timeline: text("timeline").default("").notNull(),
  message: text("message").default("").notNull(),
  sourcePage: text("source_page").default("/contact").notNull(),
  status: text("status").default("New").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const mediaAssets = pgTable("media_assets", {
  id: text("id").primaryKey(),
  publicId: text("public_id").notNull(),
  url: text("url").notNull(),
  secureUrl: text("secure_url").notNull(),
  resourceType: text("resource_type").default("image").notNull(),
  format: text("format").default("").notNull(),
  width: integer("width"),
  height: integer("height"),
  bytes: integer("bytes").default(0).notNull(),
  folder: text("folder").default("aura/media").notNull(),
  title: text("title").notNull(),
  altText: text("alt_text").default("").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const playScores = pgTable("play_scores", {
  id: text("id").primaryKey(),
  game: text("game").notNull(), // "dash" | "cadence" | "relay"
  mode: text("mode").default("daily").notNull(), // "daily" | "endless" | "stage"
  dateKey: text("date_key").notNull(), // YYYY-MM-DD UTC
  playerName: text("player_name").notNull(),
  score: integer("score").notNull(),
  metricPrimary: text("metric_primary").default("").notNull(),
  metricSecondary: text("metric_secondary").default("").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export interface CmsIssueDiagnosticJson {
  pathname: string;
  userAgent: string;
  viewport: string;
  dbConnected: boolean;
  capturedAt: string;
  extraPayload?: string;
}

export const cmsIssueLogs = pgTable("cms_issue_logs", {
  id: text("id").primaryKey(),
  referenceCode: text("reference_code").notNull(),
  module: text("module").notNull(),
  route: text("route").notNull(),
  severity: text("severity").default("Medium").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  stepsToReproduce: text("steps_to_reproduce").default("").notNull(),
  reporterEmail: text("reporter_email").notNull(),
  reporterName: text("reporter_name").notNull(),
  errorTrace: text("error_trace").default("").notNull(),
  clientEnv: jsonb("client_env").$type<CmsIssueDiagnosticJson>().notNull(),
  attachmentUrl: text("attachment_url").default("").notNull(),
  emailDispatched: boolean("email_dispatched").default(false).notNull(),
  status: text("status").default("Open").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
