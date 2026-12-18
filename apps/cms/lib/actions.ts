"use server";

import { revalidatePath } from "next/cache";
import {
  eq,
  getDb,
  seedAllContent,
  siteSections,
  services,
  industries,
  caseStudies,
  blogPosts,
  jobs,
  teamMembers,
  testimonials,
  jobApplications,
  contactLeads,
  mediaAssets,
  type BpoServiceRecord,
  type IndustryRecord,
  type CaseStudyItemRecord,
  type BlogPostItemRecord,
  type JobPostingRecord,
  type TeamMemberRecord,
  type TestimonialRecord,
} from "@workspace/db";
import { requireAdminSession } from "@/lib/auth";
import { triggerWebRevalidation } from "@/lib/revalidate-web";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
  revalidated?: boolean;
}

function dbMissingResult(): ActionResult {
  return {
    ok: false,
    message:
      "Content database storage is not connected on this environment.",
  };
}

export async function forceRevalidateWebAction(): Promise<ActionResult> {
  await requireAdminSession();
  const res = await triggerWebRevalidation({
    tags: [
      "cms:all",
      "cms:sections",
      "cms:services",
      "cms:industries",
      "cms:case-studies",
      "cms:blog",
      "cms:careers",
      "cms:team",
      "cms:testimonials",
    ],
    paths: [
      "/",
      "/about",
      "/services",
      "/industries",
      "/case-studies",
      "/blog",
      "/careers",
      "/contact",
      "/security",
      "/capacity-planner",
      "/status",
      "/privacy",
      "/terms",
      "/cookies",
    ],
  });

  revalidatePath("/", "layout");
  return {
    ok: res.ok,
    revalidated: res.ok,
    message: res.ok
      ? `Synced & revalidated public site (${res.revalidatedPaths.length} routes).`
      : `Database is synced, but public webhook reported: ${res.error}`,
  };
}

export async function seedDatabaseAction(
  overwrite = false
): Promise<ActionResult> {
  await requireAdminSession();
  const res = await seedAllContent({ overwrite });
  if (!res.seeded) {
    return { ok: false, message: res.reason || "Seed failed." };
  }
  const webSync = await triggerWebRevalidation({
    tags: [
      "cms:all",
      "cms:sections",
      "cms:services",
      "cms:industries",
      "cms:case-studies",
      "cms:blog",
      "cms:careers",
      "cms:team",
      "cms:testimonials",
    ],
    paths: ["/", "/about", "/services", "/industries", "/case-studies", "/blog", "/careers"],
  });
  revalidatePath("/", "layout");
  return {
    ok: true,
    revalidated: webSync.ok,
    data: res.counts,
    message: `Synced ${res.counts.services} services, ${res.counts.industries} industries, ${res.counts.caseStudies} case studies, ${res.counts.blogPosts} posts, ${res.counts.jobs} jobs, and ${res.counts.sections} page sections.`,
  };
}

export async function saveSiteSectionAction(input: {
  key: string;
  label: string;
  category: string;
  payload: Record<string, unknown>;
}): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  await db
    .insert(siteSections)
    .values({
      key: input.key,
      label: input.label,
      category: input.category,
      payload: input.payload,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteSections.key,
      set: {
        label: input.label,
        category: input.category,
        payload: input.payload,
        updatedAt: new Date(),
      },
    });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:sections", `cms:section:${input.key}`],
    paths: [
      "/",
      "/about",
      "/services",
      "/industries",
      "/case-studies",
      "/blog",
      "/careers",
      "/contact",
      "/security",
      "/capacity-planner",
      "/status",
      "/privacy",
      "/terms",
      "/cookies",
    ],
  });
  revalidatePath("/sections");
  revalidatePath("/forms");
  revalidatePath("/settings");
  revalidatePath("/");
  return {
    ok: true,
    revalidated: webSync.ok,
    message: `Saved "${input.label}" and refreshed live website.`,
  };
}

export async function upsertServiceAction(
  input: BpoServiceRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  const row = {
    id: input.id.trim(),
    number: input.number.trim(),
    category: input.category,
    categoryLabel: input.categoryLabel.trim(),
    title: input.title.trim(),
    tag: input.tag.trim(),
    description: input.description.trim(),
    image: input.image.trim(),
    link: `/services/${input.id.trim()}`,
    contactHref: `/contact?service=${input.id.trim()}`,
    metricLabel: input.metricLabel.trim(),
    metricValue: input.metricValue.trim(),
    slaSummary: input.slaSummary.trim(),
    deliverables: input.deliverables,
    detailHeadline: input.detailHeadline.trim(),
    longDescription: input.longDescription.trim(),
    deploymentWindow: input.deploymentWindow.trim(),
    coverageWindow: input.coverageWindow.trim(),
    workflows: input.workflows,
    podRoles: input.podRoles,
    impactMetrics: input.impactMetrics,
    faqs: input.faqs,
    sortOrder: input.sortOrder ?? 0,
    published: input.published ?? true,
    updatedAt: new Date(),
  };

  await db
    .insert(services)
    .values(row)
    .onConflictDoUpdate({
      target: services.id,
      set: row,
    });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:services", `cms:service:${row.id}`],
    paths: ["/", "/services", `/services/${row.id}`],
  });
  revalidatePath("/services");
  revalidatePath("/");
  return {
    ok: true,
    revalidated: webSync.ok,
    message: `Saved service "${row.title}" cleanly.`,
  };
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  await db.delete(services).where(eq(services.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:services"],
    paths: ["/", "/services", `/services/${id}`],
  });
  revalidatePath("/services");
  return {
    ok: true,
    revalidated: webSync.ok,
    message: "Service removed.",
  };
}

export async function upsertIndustryAction(
  input: IndustryRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  const row = {
    id: input.id.trim(),
    slug: input.slug.trim(),
    number: input.number.trim(),
    title: input.title.trim(),
    tagline: input.tagline.trim(),
    heroHeadline: input.heroHeadline.trim(),
    overview: input.overview.trim(),
    complianceStandards: input.complianceStandards,
    keyMetrics: input.keyMetrics,
    workflows: input.workflows,
    recommendedServices: input.recommendedServices,
    deploymentWindow: input.deploymentWindow.trim(),
    dotColor: input.dotColor || "#17ACBA",
    sortOrder: input.sortOrder ?? 0,
    published: input.published ?? true,
    updatedAt: new Date(),
  };

  await db
    .insert(industries)
    .values(row)
    .onConflictDoUpdate({ target: industries.id, set: row });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:industries"],
    paths: ["/", "/industries", `/industries/${row.slug}`],
  });
  revalidatePath("/industries");
  return { ok: true, revalidated: webSync.ok, message: `Saved industry "${row.title}".` };
}

export async function deleteIndustryAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(industries).where(eq(industries.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:industries"],
    paths: ["/", "/industries"],
  });
  revalidatePath("/industries");
  return { ok: true, revalidated: webSync.ok, message: "Industry deleted." };
}

export async function upsertCaseStudyAction(
  input: CaseStudyItemRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  const row = {
    id: input.id.trim(),
    slug: input.slug.trim(),
    number: input.number.trim(),
    company: input.company.trim(),
    industry: input.industry.trim(),
    practice: input.practice.trim(),
    title: input.title.trim(),
    summary: input.summary.trim(),
    headlineStat: input.headlineStat.trim(),
    headlineLabel: input.headlineLabel.trim(),
    deploymentTime: input.deploymentTime.trim(),
    podSize: input.podSize.trim(),
    challenge: input.challenge.trim(),
    solutionArchitecture: input.solutionArchitecture.trim(),
    beforeAfterMetrics: input.beforeAfterMetrics,
    quote: input.quote.trim(),
    author: input.author.trim(),
    role: input.role.trim(),
    sortOrder: input.sortOrder ?? 0,
    published: input.published ?? true,
    updatedAt: new Date(),
  };

  await db
    .insert(caseStudies)
    .values(row)
    .onConflictDoUpdate({ target: caseStudies.id, set: row });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:case-studies"],
    paths: ["/case-studies", `/case-studies/${row.slug}`],
  });
  revalidatePath("/case-studies");
  return {
    ok: true,
    revalidated: webSync.ok,
    message: `Saved case study "${row.company}".`,
  };
}

export async function deleteCaseStudyAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(caseStudies).where(eq(caseStudies.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:case-studies"],
    paths: ["/case-studies"],
  });
  revalidatePath("/case-studies");
  return { ok: true, revalidated: webSync.ok, message: "Case study deleted." };
}

export async function upsertBlogPostAction(
  input: BlogPostItemRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  const row = {
    id: input.id.trim(),
    slug: input.slug.trim(),
    title: input.title.trim(),
    category: input.category,
    status: input.status,
    featured: input.featured,
    excerpt: input.excerpt.trim(),
    coverImage: input.coverImage.trim(),
    readTimeMinutes: Number(input.readTimeMinutes) || 5,
    authorName: input.authorName.trim(),
    authorRole: input.authorRole.trim(),
    publishedAt: input.publishedAt.trim(),
    keyTakeaways: input.keyTakeaways,
    sections: input.sections,
    updatedAt: new Date(),
  };

  await db
    .insert(blogPosts)
    .values(row)
    .onConflictDoUpdate({ target: blogPosts.id, set: row });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:blog"],
    paths: ["/blog", `/blog/${row.slug}`],
  });
  revalidatePath("/blog");
  return { ok: true, revalidated: webSync.ok, message: `Saved post "${row.title}".` };
}

export async function deleteBlogPostAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:blog"],
    paths: ["/blog"],
  });
  revalidatePath("/blog");
  return { ok: true, revalidated: webSync.ok, message: "Blog post removed." };
}

export async function upsertJobAction(
  input: JobPostingRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  const row = {
    id: input.id.trim(),
    slug: input.slug.trim(),
    number: input.number.trim(),
    title: input.title.trim(),
    department: input.department,
    hub: input.hub,
    workModel: input.workModel,
    shift: input.shift,
    experienceBand: input.experienceBand.trim(),
    employmentType: input.employmentType,
    compensationRange: input.compensationRange.trim(),
    status: input.status,
    summary: input.summary.trim(),
    overview: input.overview.trim(),
    responsibilities: input.responsibilities,
    requirements: input.requirements,
    benefits: input.benefits,
    screeningQuestions: input.screeningQuestions,
    postedAt: input.postedAt.trim(),
    updatedAt: new Date(),
  };

  await db
    .insert(jobs)
    .values(row)
    .onConflictDoUpdate({ target: jobs.id, set: row });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:careers"],
    paths: ["/careers", `/careers/${row.slug}`],
  });
  revalidatePath("/careers");
  return { ok: true, revalidated: webSync.ok, message: `Saved role "${row.title}".` };
}

export async function deleteJobAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(jobs).where(eq(jobs.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:careers"],
    paths: ["/careers"],
  });
  revalidatePath("/careers");
  return { ok: true, revalidated: webSync.ok, message: "Job role deleted." };
}

export async function upsertTeamMemberAction(
  input: TeamMemberRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  await db
    .insert(teamMembers)
    .values({ ...input, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: teamMembers.id,
      set: { ...input, updatedAt: new Date() },
    });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:team"],
    paths: ["/", "/about"],
  });
  revalidatePath("/team");
  return { ok: true, revalidated: webSync.ok, message: `Saved leader "${input.name}".` };
}

export async function deleteTeamMemberAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(teamMembers).where(eq(teamMembers.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:team"],
    paths: ["/", "/about"],
  });
  revalidatePath("/team");
  return { ok: true, revalidated: webSync.ok, message: "Team member deleted." };
}

export async function upsertTestimonialAction(
  input: TestimonialRecord
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();

  await db
    .insert(testimonials)
    .values({ ...input, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: testimonials.id,
      set: { ...input, updatedAt: new Date() },
    });

  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:testimonials"],
    paths: ["/"],
  });
  revalidatePath("/testimonials");
  return { ok: true, revalidated: webSync.ok, message: `Saved quote from ${input.author}.` };
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(testimonials).where(eq(testimonials.id, id));
  const webSync = await triggerWebRevalidation({
    tags: ["cms:all", "cms:testimonials"],
    paths: ["/"],
  });
  revalidatePath("/testimonials");
  return { ok: true, revalidated: webSync.ok, message: "Testimonial deleted." };
}

export async function updateApplicationStatusAction(
  id: string,
  status: string
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db
    .update(jobApplications)
    .set({ status, updatedAt: new Date() })
    .where(eq(jobApplications.id, id));
  revalidatePath("/applications");
  return { ok: true, message: `Updated candidate status to ${status}.` };
}

export async function updateApplicationNotesAction(
  id: string,
  notes: string
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db
    .update(jobApplications)
    .set({ notes, updatedAt: new Date() })
    .where(eq(jobApplications.id, id));
  revalidatePath("/applications");
  return { ok: true, message: "Candidate notes saved." };
}

export async function deleteApplicationAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(jobApplications).where(eq(jobApplications.id, id));
  revalidatePath("/applications");
  return { ok: true, message: "Application removed." };
}

export async function updateLeadStatusAction(
  id: string,
  status: string
): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db
    .update(contactLeads)
    .set({ status, updatedAt: new Date() })
    .where(eq(contactLeads.id, id));
  revalidatePath("/leads");
  return { ok: true, message: `Updated lead status to ${status}.` };
}

export async function deleteLeadAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(contactLeads).where(eq(contactLeads.id, id));
  revalidatePath("/leads");
  return { ok: true, message: "Inquiry removed." };
}

export async function deleteMediaAssetAction(id: string): Promise<ActionResult> {
  await requireAdminSession();
  const db = getDb();
  if (!db) return dbMissingResult();
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  revalidatePath("/media");
  return { ok: true, message: "Media reference deleted." };
}
