import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { BlogArchiveView } from "@/components/marketing/blog";
import { getCachedBlogPosts, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Insights & Operational Playbooks | Aura BPO",
	description:
		"Field notes on customer operations, double-blind QA calibration, compliance architecture, and BPO unit economics.",
};

export default async function BlogPage() {
	const [posts, settings] = await Promise.all([
		getCachedBlogPosts(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.blog === false) {
		notFound();
	}
	return <BlogArchiveView posts={posts} />;
}
