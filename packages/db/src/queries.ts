import { and, asc, count, desc, eq, gt, ilike, or } from "drizzle-orm";
import { getDb } from "./client";
import { isDatabaseConfigured } from "./env";
import {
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
  playScores,
  cmsIssueLogs,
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
  type BpoServiceRecord,
  type IndustryRecord,
  type CaseStudyItemRecord,
  type BlogPostItemRecord,
  type BlogCategory,
  type PostStatus,
  type JobPostingRecord,
  type JobDepartment,
  type JobHub,
  type WorkModel,
  type ShiftSchedule,
  type JobStatus,
  type TeamMemberRecord,
  type TestimonialRecord,
} from "./defaults/index";

/**
 * Queries with automatic typed fallback so public site & CMS preview work
 * cleanly even before DATABASE_URL is populated, and immediately serve live
 * Neon Postgres records once seeded/updated.
 */

export async function getAllServices(options?: {
  includeUnpublished?: boolean;
}): Promise<BpoServiceRecord[]> {
  const db = getDb();
  if (!db) return DEFAULT_SERVICES;
  try {
    const rows = options?.includeUnpublished
      ? await db.select().from(services).orderBy(asc(services.sortOrder), asc(services.number))
      : await db
          .select()
          .from(services)
          .where(eq(services.published, true))
          .orderBy(asc(services.sortOrder), asc(services.number));
    if (rows.length === 0 && !options?.includeUnpublished) return DEFAULT_SERVICES;
    return rows.map((r) => ({
      ...r,
      category: r.category as BpoServiceRecord["category"],
    }));
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getServiceRecordById(
  id: string
): Promise<BpoServiceRecord | undefined> {
  const db = getDb();
  if (!db) return DEFAULT_SERVICES.find((s) => s.id === id);
  try {
    const [row] = await db.select().from(services).where(eq(services.id, id)).limit(1);
    if (!row) return DEFAULT_SERVICES.find((s) => s.id === id);
    return { ...row, category: row.category as BpoServiceRecord["category"] };
  } catch {
    return DEFAULT_SERVICES.find((s) => s.id === id);
  }
}

export async function getAllIndustries(options?: {
  includeUnpublished?: boolean;
}): Promise<IndustryRecord[]> {
  const db = getDb();
  if (!db) return DEFAULT_INDUSTRIES;
  try {
    const rows = options?.includeUnpublished
      ? await db.select().from(industries).orderBy(asc(industries.sortOrder), asc(industries.number))
      : await db
          .select()
          .from(industries)
          .where(eq(industries.published, true))
          .orderBy(asc(industries.sortOrder), asc(industries.number));
    if (rows.length === 0 && !options?.includeUnpublished) return DEFAULT_INDUSTRIES;
    return rows;
  } catch {
    return DEFAULT_INDUSTRIES;
  }
}

export async function getIndustryRecordBySlug(
  slug: string
): Promise<IndustryRecord | undefined> {
  const db = getDb();
  if (!db) return DEFAULT_INDUSTRIES.find((i) => i.slug === slug);
  try {
    const [row] = await db.select().from(industries).where(eq(industries.slug, slug)).limit(1);
    if (!row) return DEFAULT_INDUSTRIES.find((i) => i.slug === slug);
    return row;
  } catch {
    return DEFAULT_INDUSTRIES.find((i) => i.slug === slug);
  }
}

export async function getAllCaseStudies(options?: {
  includeUnpublished?: boolean;
}): Promise<CaseStudyItemRecord[]> {
  const db = getDb();
  if (!db) return DEFAULT_CASE_STUDIES;
  try {
    const rows = options?.includeUnpublished
      ? await db.select().from(caseStudies).orderBy(asc(caseStudies.sortOrder), asc(caseStudies.number))
      : await db
          .select()
          .from(caseStudies)
          .where(eq(caseStudies.published, true))
          .orderBy(asc(caseStudies.sortOrder), asc(caseStudies.number));
    if (rows.length === 0 && !options?.includeUnpublished) return DEFAULT_CASE_STUDIES;
    return rows;
  } catch {
    return DEFAULT_CASE_STUDIES;
  }
}

export async function getCaseStudyRecordBySlug(
  slug: string
): Promise<CaseStudyItemRecord | undefined> {
  const db = getDb();
  if (!db) return DEFAULT_CASE_STUDIES.find((c) => c.slug === slug);
  try {
    const [row] = await db.select().from(caseStudies).where(eq(caseStudies.slug, slug)).limit(1);
    if (!row) return DEFAULT_CASE_STUDIES.find((c) => c.slug === slug);
    return row;
  } catch {
    return DEFAULT_CASE_STUDIES.find((c) => c.slug === slug);
  }
}

export async function getAllBlogPosts(options?: {
  includeDrafts?: boolean;
}): Promise<BlogPostItemRecord[]> {
  const db = getDb();
  if (!db) {
    return options?.includeDrafts
      ? DEFAULT_BLOG_POSTS
      : DEFAULT_BLOG_POSTS.filter((p) => p.status === "published");
  }
  try {
    const rows = options?.includeDrafts
      ? await db.select().from(blogPosts).orderBy(desc(blogPosts.publishedAt))
      : await db
          .select()
          .from(blogPosts)
          .where(eq(blogPosts.status, "published"))
          .orderBy(desc(blogPosts.publishedAt));
    if (rows.length === 0 && !options?.includeDrafts) {
      return DEFAULT_BLOG_POSTS.filter((p) => p.status === "published");
    }
    return rows.map((r) => ({
      ...r,
      category: r.category as BlogCategory,
      status: r.status as PostStatus,
    }));
  } catch {
    return DEFAULT_BLOG_POSTS.filter((p) => p.status === "published");
  }
}

export async function getBlogPostRecordBySlug(
  slug: string,
  options?: { includeDrafts?: boolean }
): Promise<BlogPostItemRecord | undefined> {
  const db = getDb();
  if (!db) {
    return DEFAULT_BLOG_POSTS.find(
      (p) => p.slug === slug && (options?.includeDrafts || p.status === "published")
    );
  }
  try {
    const [row] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
    if (!row) {
      return DEFAULT_BLOG_POSTS.find(
        (p) => p.slug === slug && (options?.includeDrafts || p.status === "published")
      );
    }
    if (!options?.includeDrafts && row.status !== "published") return undefined;
    return {
      ...row,
      category: row.category as BlogCategory,
      status: row.status as PostStatus,
    };
  } catch {
    return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug);
  }
}

export async function getAllJobs(options?: {
  includeAllStatuses?: boolean;
}): Promise<JobPostingRecord[]> {
  const db = getDb();
  if (!db) {
    return options?.includeAllStatuses
      ? DEFAULT_JOBS
      : DEFAULT_JOBS.filter((j) => j.status === "published");
  }
  try {
    const rows = options?.includeAllStatuses
      ? await db.select().from(jobs).orderBy(asc(jobs.number))
      : await db
          .select()
          .from(jobs)
          .where(eq(jobs.status, "published"))
          .orderBy(asc(jobs.number));
    if (rows.length === 0 && !options?.includeAllStatuses) {
      return DEFAULT_JOBS.filter((j) => j.status === "published");
    }
    return rows.map((r) => ({
      ...r,
      department: r.department as JobDepartment,
      hub: r.hub as JobHub,
      workModel: r.workModel as WorkModel,
      shift: r.shift as ShiftSchedule,
      employmentType: r.employmentType as "Full-Time" | "Contract",
      status: r.status as JobStatus,
    }));
  } catch {
    return DEFAULT_JOBS.filter((j) => j.status === "published");
  }
}

export async function getJobRecordBySlug(
  slug: string,
  options?: { includeAllStatuses?: boolean }
): Promise<JobPostingRecord | undefined> {
  const db = getDb();
  if (!db) {
    return DEFAULT_JOBS.find(
      (j) => j.slug === slug && (options?.includeAllStatuses || j.status === "published")
    );
  }
  try {
    const [row] = await db.select().from(jobs).where(eq(jobs.slug, slug)).limit(1);
    if (!row) {
      return DEFAULT_JOBS.find(
        (j) => j.slug === slug && (options?.includeAllStatuses || j.status === "published")
      );
    }
    if (!options?.includeAllStatuses && row.status !== "published") return undefined;
    return {
      ...row,
      department: row.department as JobDepartment,
      hub: row.hub as JobHub,
      workModel: row.workModel as WorkModel,
      shift: row.shift as ShiftSchedule,
      employmentType: row.employmentType as "Full-Time" | "Contract",
      status: row.status as JobStatus,
    };
  } catch {
    return DEFAULT_JOBS.find((j) => j.slug === slug);
  }
}

export async function getAllTeamMembers(options?: {
  includeUnpublished?: boolean;
}): Promise<TeamMemberRecord[]> {
  const db = getDb();
  if (!db) return DEFAULT_TEAM_MEMBERS;
  try {
    const rows = options?.includeUnpublished
      ? await db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder))
      : await db
          .select()
          .from(teamMembers)
          .where(eq(teamMembers.published, true))
          .orderBy(asc(teamMembers.sortOrder));
    if (rows.length === 0 && !options?.includeUnpublished) return DEFAULT_TEAM_MEMBERS;
    return rows;
  } catch {
    return DEFAULT_TEAM_MEMBERS;
  }
}

export async function getAllTestimonials(options?: {
  includeUnpublished?: boolean;
}): Promise<TestimonialRecord[]> {
  const db = getDb();
  if (!db) return DEFAULT_TESTIMONIALS;
  try {
    const rows = options?.includeUnpublished
      ? await db.select().from(testimonials).orderBy(asc(testimonials.sortOrder))
      : await db
          .select()
          .from(testimonials)
          .where(eq(testimonials.published, true))
          .orderBy(asc(testimonials.sortOrder));
    if (rows.length === 0 && !options?.includeUnpublished) return DEFAULT_TESTIMONIALS;
    return rows;
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

export async function getSiteSectionPayload<T extends object>(
  key: string
): Promise<T> {
  const fallback = DEFAULT_SITE_SECTIONS.find((s) => s.key === key)?.payload as unknown as T;
  const db = getDb();
  if (!db) return fallback;
  try {
    const [row] = await db
      .select()
      .from(siteSections)
      .where(eq(siteSections.key, key))
      .limit(1);
    if (!row) return fallback;
    return { ...fallback, ...(row.payload as unknown as T) };
  } catch {
    return fallback;
  }
}

export async function getAllSiteSections() {
  const defaults = DEFAULT_SITE_SECTIONS.map((s) => ({
    ...s,
    updatedAt: new Date(),
  }));
  const db = getDb();
  if (!db) return defaults;
  try {
    const rows = await db.select().from(siteSections).orderBy(asc(siteSections.key));
    if (rows.length === 0) return defaults;
    const byKey = new Map(rows.map((r) => [r.key, r]));
    return defaults.map((def) => {
      const existing = byKey.get(def.key);
      if (!existing) return def;
      return {
        ...existing,
        payload: { ...def.payload, ...existing.payload },
      };
    });
  } catch {
    return defaults;
  }
}

export async function listJobApplications() {
  const db = getDb();
  if (!db) return [];
  try {
    return await db
      .select()
      .from(jobApplications)
      .orderBy(desc(jobApplications.submittedAt));
  } catch {
    return [];
  }
}

export async function listContactLeads() {
  const db = getDb();
  if (!db) return [];
  try {
    return await db.select().from(contactLeads).orderBy(desc(contactLeads.submittedAt));
  } catch {
    return [];
  }
}

export async function listMediaAssets() {
  const db = getDb();
  if (!db) return [];
  try {
    return await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
  } catch {
    return [];
  }
}

export async function getCmsDashboardSummary() {
  const dbConnected = isDatabaseConfigured();
  const [
    allServices,
    allIndustries,
    allCaseStudies,
    allPosts,
    allJobs,
    allTeam,
    allTestimonials,
    allSections,
    applications,
    leads,
    media,
  ] = await Promise.all([
    getAllServices({ includeUnpublished: true }),
    getAllIndustries({ includeUnpublished: true }),
    getAllCaseStudies({ includeUnpublished: true }),
    getAllBlogPosts({ includeDrafts: true }),
    getAllJobs({ includeAllStatuses: true }),
    getAllTeamMembers({ includeUnpublished: true }),
    getAllTestimonials({ includeUnpublished: true }),
    getAllSiteSections(),
    listJobApplications(),
    listContactLeads(),
    listMediaAssets(),
  ]);

  return {
    dbConnected,
    counts: {
      services: allServices.length,
      industries: allIndustries.length,
      caseStudies: allCaseStudies.length,
      blogPosts: allPosts.length,
      jobs: allJobs.length,
      teamMembers: allTeam.length,
      testimonials: allTestimonials.length,
      sections: allSections.length,
      applications: applications.length,
      newApplications: applications.filter((a) => a.status === "New").length,
      leads: leads.length,
      newLeads: leads.filter((l) => l.status === "New").length,
      media: media.length,
    },
    recentApplications: applications.slice(0, 5),
    recentLeads: leads.slice(0, 5),
  };
}

export interface PlayScoreRow {
  id: string;
  playerName: string;
  score: number;
  metricPrimary: string;
  metricSecondary: string;
  dateKey: string;
  createdAt: Date;
}

export interface PlayStandingSummary {
  id: string;
  rank: number;
  playerName: string;
  score: number;
  metricPrimary: string;
  metricSecondary: string;
  dateKey: string;
}

export interface PlayLeaderboardPageResult {
  scores: PlayScoreRow[];
  totalCount: number;
  hasMore: boolean;
  nextOffset: number | null;
  myStanding: PlayStandingSummary | null;
}

const PLAY_SCORE_COLUMNS = {
  id: playScores.id,
  playerName: playScores.playerName,
  score: playScores.score,
  metricPrimary: playScores.metricPrimary,
  metricSecondary: playScores.metricSecondary,
  dateKey: playScores.dateKey,
  createdAt: playScores.createdAt,
} as const;

function buildPlayBoardWhere(params: {
  game: string;
  mode: string;
  dateKey?: string;
}) {
  return params.mode === "daily" && params.dateKey
    ? and(
        eq(playScores.game, params.game),
        eq(playScores.mode, "daily"),
        eq(playScores.dateKey, params.dateKey)
      )
    : and(eq(playScores.game, params.game), eq(playScores.mode, params.mode));
}

export async function getTopPlayScores(params: {
  game: string;
  mode: string;
  dateKey?: string;
  limit?: number;
}) {
  const db = getDb();
  if (!db) return [];
  try {
    const whereClause = buildPlayBoardWhere(params);

    return await db
      .select(PLAY_SCORE_COLUMNS)
      .from(playScores)
      .where(whereClause)
      .orderBy(desc(playScores.score), desc(playScores.createdAt))
      .limit(params.limit ?? 15);
  } catch {
    return [];
  }
}

export async function getPlayLeaderboardPage(params: {
  game: string;
  mode: string;
  dateKey?: string;
  limit?: number;
  offset?: number;
  playerName?: string;
  highlightId?: string;
}): Promise<PlayLeaderboardPageResult> {
  const db = getDb();
  const limit = Math.min(50, Math.max(5, Math.floor(params.limit ?? 20)));
  const offset = Math.max(0, Math.floor(params.offset ?? 0));
  if (!db) {
    return {
      scores: [],
      totalCount: 0,
      hasMore: false,
      nextOffset: null,
      myStanding: null,
    };
  }

  try {
    const whereClause = buildPlayBoardWhere(params);

    const [rowsPlusOne, countRes] = await Promise.all([
      db
        .select(PLAY_SCORE_COLUMNS)
        .from(playScores)
        .where(whereClause)
        .orderBy(desc(playScores.score), desc(playScores.createdAt))
        .limit(limit + 1)
        .offset(offset),
      db.select({ total: count() }).from(playScores).where(whereClause),
    ]);

    const hasMore = rowsPlusOne.length > limit;
    const scores = hasMore ? rowsPlusOne.slice(0, limit) : rowsPlusOne;
    const totalCount = Number(countRes[0]?.total ?? 0);
    const nextOffset = hasMore ? offset + scores.length : null;

    let myStanding: PlayStandingSummary | null = null;
    const cleanName = params.playerName?.trim();
    const cleanId = params.highlightId?.trim();

    if (offset === 0 && (cleanId || cleanName)) {
      let targetRow: PlayScoreRow | undefined;

      if (cleanId) {
        const [byId] = await db
          .select(PLAY_SCORE_COLUMNS)
          .from(playScores)
          .where(and(whereClause, eq(playScores.id, cleanId)))
          .limit(1);
        targetRow = byId;
      }

      if (!targetRow && cleanName) {
        const [byName] = await db
          .select(PLAY_SCORE_COLUMNS)
          .from(playScores)
          .where(and(whereClause, ilike(playScores.playerName, cleanName)))
          .orderBy(desc(playScores.score), desc(playScores.createdAt))
          .limit(1);
        targetRow = byName;
      }

      if (targetRow) {
        const [aheadRes] = await db
          .select({ ahead: count() })
          .from(playScores)
          .where(
            and(
              whereClause,
              or(
                gt(playScores.score, targetRow.score),
                and(
                  eq(playScores.score, targetRow.score),
                  gt(playScores.createdAt, targetRow.createdAt)
                )
              )
            )
          );
        const rank = 1 + Number(aheadRes?.ahead ?? 0);
        myStanding = {
          id: targetRow.id,
          rank,
          playerName: targetRow.playerName,
          score: targetRow.score,
          metricPrimary: targetRow.metricPrimary,
          metricSecondary: targetRow.metricSecondary,
          dateKey: targetRow.dateKey,
        };
      }
    }

    return { scores, totalCount, hasMore, nextOffset, myStanding };
  } catch {
    return {
      scores: [],
      totalCount: 0,
      hasMore: false,
      nextOffset: null,
      myStanding: null,
    };
  }
}

export async function insertPlayScore(input: {
  id: string;
  game: string;
  mode: string;
  dateKey: string;
  playerName: string;
  score: number;
  metricPrimary: string;
  metricSecondary: string;
}) {
  const db = getDb();
  if (!db) return false;
  await db.insert(playScores).values(input);
  return true;
}

export async function listCmsIssueLogs() {
  const db = getDb();
  if (!db) return [];
  try {
    return await db
      .select()
      .from(cmsIssueLogs)
      .orderBy(desc(cmsIssueLogs.createdAt))
      .limit(40);
  } catch {
    return [];
  }
}
