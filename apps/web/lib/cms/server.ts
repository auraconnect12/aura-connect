import { unstable_cache } from "next/cache";
import {
  getAllServices,
  getServiceRecordById,
  getAllIndustries,
  getIndustryRecordBySlug,
  getAllCaseStudies,
  getCaseStudyRecordBySlug,
  getAllBlogPosts,
  getBlogPostRecordBySlug,
  getAllJobs,
  getJobRecordBySlug,
  getAllTeamMembers,
  getAllTestimonials,
  getSiteSectionPayload,
  type HomeHeroPayload,
  type HomeAboutPayload,
  type HomeHowItWorksPayload,
  type HomeCtaPayload,
  type AboutHeroPayload,
  type SiteGlobalPayload,
} from "@workspace/db";

const CACHE_TTL_SECONDS = process.env.NODE_ENV === "development" ? 5 : 3600;

export const getCachedServices = unstable_cache(
  async () => getAllServices(),
  ["web:services"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:services"] }
);

export const getCachedServiceById = (id: string) =>
  unstable_cache(
    async () => getServiceRecordById(id),
    ["web:service", id],
    {
      revalidate: CACHE_TTL_SECONDS,
      tags: ["cms:all", "cms:services", `cms:service:${id}`],
    }
  )();

export const getCachedIndustries = unstable_cache(
  async () => getAllIndustries(),
  ["web:industries"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:industries"] }
);

export const getCachedIndustryBySlug = (slug: string) =>
  unstable_cache(
    async () => getIndustryRecordBySlug(slug),
    ["web:industry", slug],
    { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:industries"] }
  )();

export const getCachedCaseStudies = unstable_cache(
  async () => getAllCaseStudies(),
  ["web:case-studies"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:case-studies"] }
);

export const getCachedCaseStudyBySlug = (slug: string) =>
  unstable_cache(
    async () => getCaseStudyRecordBySlug(slug),
    ["web:case-study", slug],
    { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:case-studies"] }
  )();

export const getCachedBlogPosts = unstable_cache(
  async () => getAllBlogPosts(),
  ["web:blog-posts"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:blog"] }
);

export const getCachedBlogPostBySlug = (slug: string) =>
  unstable_cache(
    async () => getBlogPostRecordBySlug(slug),
    ["web:blog-post", slug],
    { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:blog"] }
  )();

export const getCachedJobs = unstable_cache(
  async () => getAllJobs(),
  ["web:jobs"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:careers"] }
);

export const getCachedJobBySlug = (slug: string) =>
  unstable_cache(
    async () => getJobRecordBySlug(slug),
    ["web:job", slug],
    { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:careers"] }
  )();

export const getCachedTeamMembers = unstable_cache(
  async () => getAllTeamMembers(),
  ["web:team"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:team"] }
);

export const getCachedTestimonials = unstable_cache(
  async () => getAllTestimonials(),
  ["web:testimonials"],
  { revalidate: CACHE_TTL_SECONDS, tags: ["cms:all", "cms:testimonials"] }
);

export const getCachedSection = <T extends object>(key: string) =>
  unstable_cache(
    async () => getSiteSectionPayload<T>(key),
    ["web:section", key],
    {
      revalidate: CACHE_TTL_SECONDS,
      tags: ["cms:all", "cms:sections", `cms:section:${key}`],
    }
  )();

export async function getHomePageCmsData() {
  const [hero, about, howItWorks, cta, services, teamMembers, testimonials] =
    await Promise.all([
      getCachedSection<HomeHeroPayload>("home.hero"),
      getCachedSection<HomeAboutPayload>("home.about"),
      getCachedSection<HomeHowItWorksPayload>("home.howItWorks"),
      getCachedSection<HomeCtaPayload>("home.cta"),
      getCachedServices(),
      getCachedTeamMembers(),
      getCachedTestimonials(),
    ]);
  return { hero, about, howItWorks, cta, services, teamMembers, testimonials };
}

export async function getGlobalSiteCmsData() {
  return getCachedSection<SiteGlobalPayload>("site.global");
}

export type {
  HomeHeroPayload,
  HomeAboutPayload,
  HomeHowItWorksPayload,
  HomeCtaPayload,
  AboutHeroPayload,
  SiteGlobalPayload,
};
