import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { loadMonorepoEnv } from "@workspace/db/env";

export async function POST(request: Request) {
  loadMonorepoEnv();
  const expectedSecret =
    process.env.REVALIDATE_SECRET?.trim() ||
    "aura-isr-sync-secret-change-in-production-2026";

  const provided = request.headers.get("x-revalidate-secret")?.trim() || "";
  if (provided !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      tags?: unknown;
      paths?: unknown;
    };
    const tags = Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === "string" && t.length > 0)
      : ["cms:all"];
    const paths = Array.isArray(body.paths)
      ? body.paths.filter((p): p is string => typeof p === "string" && p.startsWith("/"))
      : [];

    for (const tag of tags) {
      // Immediate invalidation so refreshes right after CMS Save show fresh Neon content
      revalidateTag(tag, { expire: 0 });
    }
    if (tags.includes("cms:all") || tags.includes("cms:sections")) {
      revalidatePath("/", "layout");
    }
    for (const path of paths) {
      revalidatePath(path);
    }

    return NextResponse.json({
      ok: true,
      revalidatedTags: tags,
      revalidatedPaths: paths,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid revalidation payload." },
      { status: 400 }
    );
  }
}
