import { getDb } from "./client";
import {
  siteSections,
  services,
  industries,
  caseStudies,
  blogPosts,
  jobs,
  teamMembers,
  testimonials,
} from "./schema";
import {
  DEFAULT_SITE_SECTIONS,
  DEFAULT_SERVICES,
  DEFAULT_INDUSTRIES,
  DEFAULT_CASE_STUDIES,
  DEFAULT_BLOG_POSTS,
  DEFAULT_JOBS,
  DEFAULT_TEAM_MEMBERS,
  DEFAULT_TESTIMONIALS,
} from "./defaults/index";

export interface SeedSummary {
  seeded: boolean;
  reason?: string;
  counts: {
    sections: number;
    services: number;
    industries: number;
    caseStudies: number;
    blogPosts: number;
    jobs: number;
    teamMembers: number;
    testimonials: number;
  };
}

/**
 * Seeds all Aura BPO canonical website content into Neon Postgres.
 * Safe & idempotent by default (inserts missing records without overwriting edits).
 */
export async function seedAllContent(options?: {
  overwrite?: boolean;
}): Promise<SeedSummary> {
  const db = getDb();
  if (!db) {
    return {
      seeded: false,
      reason: "DATABASE_URL is not configured yet in .env.",
      counts: {
        sections: 0,
        services: 0,
        industries: 0,
        caseStudies: 0,
        blogPosts: 0,
        jobs: 0,
        teamMembers: 0,
        testimonials: 0,
      },
    };
  }

  const overwrite = Boolean(options?.overwrite);

  for (const sec of DEFAULT_SITE_SECTIONS) {
    if (overwrite && sec.key !== "site.settings") {
      await db
        .insert(siteSections)
        .values({
          key: sec.key,
          label: sec.label,
          category: sec.category,
          payload: sec.payload,
        })
        .onConflictDoUpdate({
          target: siteSections.key,
          set: {
            label: sec.label,
            category: sec.category,
            payload: sec.payload,
            updatedAt: new Date(),
          },
        });
    } else {
      await db
        .insert(siteSections)
        .values({
          key: sec.key,
          label: sec.label,
          category: sec.category,
          payload: sec.payload,
        })
        .onConflictDoNothing({ target: siteSections.key });
    }
  }

  for (const srv of DEFAULT_SERVICES) {
    const row = {
      id: srv.id,
      number: srv.number,
      category: srv.category,
      categoryLabel: srv.categoryLabel,
      title: srv.title,
      tag: srv.tag,
      description: srv.description,
      image: srv.image,
      link: srv.link,
      contactHref: srv.contactHref,
      metricLabel: srv.metricLabel,
      metricValue: srv.metricValue,
      slaSummary: srv.slaSummary,
      deliverables: srv.deliverables,
      detailHeadline: srv.detailHeadline,
      longDescription: srv.longDescription,
      deploymentWindow: srv.deploymentWindow,
      coverageWindow: srv.coverageWindow,
      workflows: srv.workflows,
      podRoles: srv.podRoles,
      impactMetrics: srv.impactMetrics,
      faqs: srv.faqs,
      sortOrder: srv.sortOrder ?? 0,
      published: srv.published ?? true,
    };
    if (overwrite) {
      await db
        .insert(services)
        .values(row)
        .onConflictDoUpdate({
          target: services.id,
          set: { ...row, updatedAt: new Date() },
        });
    } else {
      await db.insert(services).values(row).onConflictDoNothing({ target: services.id });
    }
  }

  for (const ind of DEFAULT_INDUSTRIES) {
    const row = {
      id: ind.id,
      slug: ind.slug,
      number: ind.number,
      title: ind.title,
      tagline: ind.tagline,
      heroHeadline: ind.heroHeadline,
      overview: ind.overview,
      complianceStandards: ind.complianceStandards,
      keyMetrics: ind.keyMetrics,
      workflows: ind.workflows,
      recommendedServices: ind.recommendedServices,
      deploymentWindow: ind.deploymentWindow,
      dotColor: ind.dotColor ?? "#17ACBA",
      sortOrder: ind.sortOrder ?? 0,
      published: ind.published ?? true,
    };
    if (overwrite) {
      await db
        .insert(industries)
        .values(row)
        .onConflictDoUpdate({
          target: industries.id,
          set: { ...row, updatedAt: new Date() },
        });
    } else {
      await db.insert(industries).values(row).onConflictDoNothing({ target: industries.id });
    }
  }

  for (const cs of DEFAULT_CASE_STUDIES) {
    const row = {
      id: cs.id,
      slug: cs.slug,
      number: cs.number,
      company: cs.company,
      industry: cs.industry,
      practice: cs.practice,
      title: cs.title,
      summary: cs.summary,
      headlineStat: cs.headlineStat,
      headlineLabel: cs.headlineLabel,
      deploymentTime: cs.deploymentTime,
      podSize: cs.podSize,
      challenge: cs.challenge,
      solutionArchitecture: cs.solutionArchitecture,
      beforeAfterMetrics: cs.beforeAfterMetrics,
      quote: cs.quote,
      author: cs.author,
      role: cs.role,
      sortOrder: cs.sortOrder ?? 0,
      published: cs.published ?? true,
    };
    if (overwrite) {
      await db
        .insert(caseStudies)
        .values(row)
        .onConflictDoUpdate({
          target: caseStudies.id,
          set: { ...row, updatedAt: new Date() },
        });
    } else {
      await db.insert(caseStudies).values(row).onConflictDoNothing({ target: caseStudies.id });
    }
  }

  for (const post of DEFAULT_BLOG_POSTS) {
    const row = {
      id: post.id,
      slug: post.slug,
      title: post.title,
      category: post.category,
      status: post.status,
      featured: post.featured,
      excerpt: post.excerpt,
      coverImage: post.coverImage,
      readTimeMinutes: post.readTimeMinutes,
      authorName: post.authorName,
      authorRole: post.authorRole,
      publishedAt: post.publishedAt,
      keyTakeaways: post.keyTakeaways,
      sections: post.sections,
    };
    if (overwrite) {
      await db
        .insert(blogPosts)
        .values(row)
        .onConflictDoUpdate({
          target: blogPosts.id,
          set: { ...row, updatedAt: new Date() },
        });
    } else {
      await db.insert(blogPosts).values(row).onConflictDoNothing({ target: blogPosts.id });
    }
  }

  for (const job of DEFAULT_JOBS) {
    const row = {
      id: job.id,
      slug: job.slug,
      number: job.number,
      title: job.title,
      department: job.department,
      hub: job.hub,
      workModel: job.workModel,
      shift: job.shift,
      experienceBand: job.experienceBand,
      employmentType: job.employmentType,
      compensationRange: job.compensationRange,
      status: job.status,
      summary: job.summary,
      overview: job.overview,
      responsibilities: job.responsibilities,
      requirements: job.requirements,
      benefits: job.benefits,
      screeningQuestions: job.screeningQuestions,
      postedAt: job.postedAt,
    };
    if (overwrite) {
      await db
        .insert(jobs)
        .values(row)
        .onConflictDoUpdate({
          target: jobs.id,
          set: { ...row, updatedAt: new Date() },
        });
    } else {
      await db.insert(jobs).values(row).onConflictDoNothing({ target: jobs.id });
    }
  }

  for (const tm of DEFAULT_TEAM_MEMBERS) {
    if (overwrite) {
      await db
        .insert(teamMembers)
        .values(tm)
        .onConflictDoUpdate({
          target: teamMembers.id,
          set: { ...tm, updatedAt: new Date() },
        });
    } else {
      await db.insert(teamMembers).values(tm).onConflictDoNothing({ target: teamMembers.id });
    }
  }

  for (const item of DEFAULT_TESTIMONIALS) {
    if (overwrite) {
      await db
        .insert(testimonials)
        .values(item)
        .onConflictDoUpdate({
          target: testimonials.id,
          set: { ...item, updatedAt: new Date() },
        });
    } else {
      await db.insert(testimonials).values(item).onConflictDoNothing({ target: testimonials.id });
    }
  }

  return {
    seeded: true,
    counts: {
      sections: DEFAULT_SITE_SECTIONS.length,
      services: DEFAULT_SERVICES.length,
      industries: DEFAULT_INDUSTRIES.length,
      caseStudies: DEFAULT_CASE_STUDIES.length,
      blogPosts: DEFAULT_BLOG_POSTS.length,
      jobs: DEFAULT_JOBS.length,
      teamMembers: DEFAULT_TEAM_MEMBERS.length,
      testimonials: DEFAULT_TESTIMONIALS.length,
    },
  };
}
