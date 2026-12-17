import { notFound } from "next/navigation";
import {
  getAllBlogPosts,
  getBlogPostRecordBySlug,
  type BlogPostItemRecord,
} from "@workspace/db";
import { BlogPostEditor } from "@/components/blog-editor";

export const dynamic = "force-dynamic";

function makeBlankPost(nextOrder: number): BlogPostItemRecord {
  const suffix = String(nextOrder).padStart(2, "0");
  return {
    id: `post-${suffix}-${Date.now().toString().slice(-3)}`,
    slug: `bpo-operations-brief-${suffix}-${Date.now().toString().slice(-3)}`,
    title: "",
    category: "CX Strategy",
    status: "published",
    featured: false,
    excerpt: "",
    coverImage:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    readTimeMinutes: 5,
    authorName: "Daniel Whitmore",
    authorRole: "Chief Operating Officer",
    publishedAt: new Date().toISOString().slice(0, 10),
    keyTakeaways: ["Dedicated team accountability eliminates cross-queue drift."],
    sections: [{ heading: "Executive Brief", paragraphs: [""] }],
  };
}

export default async function BlogDetailEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";

  const all = await getAllBlogPosts({ includeDrafts: true });
  const existingCategories = Array.from(new Set(all.map((p) => p.category)));

  if (slug === "new") {
    return (
      <BlogPostEditor
        initialPost={makeBlankPost(all.length + 1)}
        isNew
        webAppUrl={webAppUrl}
        existingCategories={existingCategories}
      />
    );
  }

  const post = await getBlogPostRecordBySlug(slug, { includeDrafts: true });
  if (!post) notFound();

  return (
    <BlogPostEditor
      initialPost={post}
      isNew={false}
      webAppUrl={webAppUrl}
      existingCategories={existingCategories}
    />
  );
}
