import { notFound } from "next/navigation";
import type { ArchivesPagesPayload, SiteSettingsPayload } from "@workspace/db";
import { BlogArchiveView } from "@/components/marketing/blog";
import { getCachedBlogPosts, getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Operational Insights & BPO Playbooks",
	description:
		"Practical guides on customer support outsourcing, UK accountancy operations, QA calibration, data privacy, and global staffing economics.",
};

export default async function BlogPage() {
	const [posts, archives, settings] = await Promise.all([
		getCachedBlogPosts(),
		getCachedSection<ArchivesPagesPayload>("archives.pages"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.blog === false) {
		notFound();
	}
	return (
		<BlogArchiveView
			posts={posts}
			header={{
				eyebrow: archives?.blogEyebrow,
				headline: archives?.blogHeadline,
				subtext: archives?.blogSubtext,
			}}
		/>
	);
}
