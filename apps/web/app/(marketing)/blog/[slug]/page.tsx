import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { BlogPostView } from "@/components/marketing/blog";
import { getCachedBlogPostBySlug, getCachedBlogPosts, getCachedSection } from "@/lib/cms/server";

interface BlogPostPageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const posts = await getCachedBlogPosts();
	return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
	params,
}: BlogPostPageProps): Promise<Metadata> {
	const { slug } = await params;
	const post = await getCachedBlogPostBySlug(slug);
	if (!post) return { title: "Article Not Found | Aura Insights" };
	return {
		title: `${post.title} | Aura Insights`,
		description: post.excerpt,
	};
}

export default async function BlogPostDetailPage({
	params,
}: BlogPostPageProps) {
	const { slug } = await params;
	const [posts, post, settings] = await Promise.all([
		getCachedBlogPosts(),
		getCachedBlogPostBySlug(slug),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.blog === false || !post) notFound();

	const relatedPosts = posts.filter((p) => p.slug !== slug).slice(0, 3);

	return <BlogPostView post={post} relatedPosts={relatedPosts} />;
}
