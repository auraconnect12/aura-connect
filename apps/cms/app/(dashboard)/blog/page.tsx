import { getAllBlogPosts } from "@workspace/db";
import { BlogManager } from "@/components/blog-manager";

export const dynamic = "force-dynamic";

export default async function CmsBlogPage() {
  const items = await getAllBlogPosts({ includeDrafts: true });
  return <BlogManager initialItems={items} />;
}
