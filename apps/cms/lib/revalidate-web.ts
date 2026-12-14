import { loadMonorepoEnv } from "@workspace/db/env";

export interface RevalidateDispatchResult {
  ok: boolean;
  targetUrl: string;
  revalidatedTags: string[];
  revalidatedPaths: string[];
  error?: string;
}

/**
 * Triggers instant cross-app Next.js 16 on-demand ISR invalidation on apps/web
 * right after any CMS mutation succeeds in Neon Postgres.
 */
export async function triggerWebRevalidation(params: {
  tags: string[];
  paths?: string[];
}): Promise<RevalidateDispatchResult> {
  loadMonorepoEnv();
  const baseUrl = (
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
  const secret =
    process.env.REVALIDATE_SECRET?.trim() ||
    "aura-isr-sync-secret-change-in-production-2026";

  const targetUrl = `${baseUrl}/api/revalidate`;

  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({
        tags: params.tags,
        paths: params.paths ?? [],
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        ok: false,
        targetUrl,
        revalidatedTags: params.tags,
        revalidatedPaths: params.paths ?? [],
        error: `HTTP ${res.status}: ${text || "Failed to revalidate apps/web"}`,
      };
    }

    return {
      ok: true,
      targetUrl,
      revalidatedTags: params.tags,
      revalidatedPaths: params.paths ?? [],
    };
  } catch (err) {
    return {
      ok: false,
      targetUrl,
      revalidatedTags: params.tags,
      revalidatedPaths: params.paths ?? [],
      error:
        err instanceof Error
          ? err.message
          : "Web app unreachable for cache revalidation.",
    };
  }
}
