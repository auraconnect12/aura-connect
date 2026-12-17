"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { CtaSection } from "@/components/marketing/home/cta-section";
import { BLOG_CATEGORIES } from "@/lib/cms/blog-data";
import type { BlogPostRecord } from "@/lib/cms/types";

interface ArchiveHeaderCopy {
	eyebrow?: string;
	headline?: string;
	subtext?: string;
}

interface BlogArchiveViewProps {
	posts: BlogPostRecord[];
	header?: ArchiveHeaderCopy;
}

export function BlogArchiveView({ posts, header }: BlogArchiveViewProps) {
	const [category, setCategory] = React.useState<string>("All");

	const categories = React.useMemo(
		() =>
			Array.from(
				new Set([...BLOG_CATEGORIES, ...posts.map((p) => p.category).filter(Boolean)])
			),
		[posts]
	);

	const featuredPost = posts.find((p) => p.featured) ?? posts[0];
	const remainingPosts = React.useMemo(() => {
		const list =
			category === "All" ? posts : posts.filter((p) => p.category === category);
		if (category === "All" && featuredPost) {
			return list.filter((p) => p.id !== featuredPost.id);
		}
		return list;
	}, [posts, category, featuredPost]);

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* ── 1. Magazine Editorial Header & Featured Playbook ── */}
			<section className="w-full bg-background pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="max-w-3xl mb-12">
						<span className="font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface mb-4 block">
							{header?.eyebrow || "Operational Insights"}
						</span>
						<h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
							{header?.headline ||
								"Field notes on customer operations, QA governance, and global scale."}
						</h1>
						<p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
							{header?.subtext ||
								"Practical playbooks authored by the operations directors running Aura's dedicated delivery teams across Americas, UK/EMEA, and APAC timezones."}
						</p>
					</div>

					{/* Featured Lead Article */}
					{featuredPost && (
						<Link
							href={`/blog/${featuredPost.slug}`}
							className="group grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-border/75 bg-card transition-colors hover:border-foreground/30"
						>
							<div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto min-h-[260px] bg-muted overflow-hidden">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={featuredPost.coverImage}
									alt={featuredPost.title}
									className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
								/>
							</div>

							<div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
								<div>
									<div className="flex items-center justify-between gap-4 font-mono text-xs mb-4">
										<span className="font-bold uppercase tracking-wider text-forest-surface">
											Featured · {featuredPost.category}
										</span>
										<span className="text-muted-foreground">
											{featuredPost.readTimeMinutes} min read
										</span>
									</div>

									<h2 className="text-xl sm:text-2xl font-medium font-heading tracking-normal text-foreground leading-snug mb-3 group-hover:text-forest-surface transition-colors">
										{featuredPost.title}
									</h2>
									<p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
										{featuredPost.excerpt}
									</p>
								</div>

								<div className="pt-5 border-t border-border/60 flex items-center justify-between gap-4">
									<div className="text-xs">
										<span className="font-semibold text-foreground block">
											{featuredPost.authorName}
										</span>
										<span className="text-muted-foreground">
											{featuredPost.authorRole}
										</span>
									</div>
									<span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
										<span>Read Playbook</span>
										<HugeiconsIcon
											icon={ArrowRight01Icon}
											strokeWidth={2}
											className="size-4 transition-transform group-hover:translate-x-1"
										/>
									</span>
								</div>
							</div>
						</Link>
					)}
				</div>
			</section>

			{/* ── 2. Category Tabs & 3-Column Insights Archive ── */}
			<section className="w-full py-16 sm:py-24 bg-background border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<Tabs value={category} onValueChange={setCategory} className="mb-10">
						<TabsList
							variant="line"
							aria-label="Filter articles by category"
							className="w-full justify-start gap-x-6 flex-wrap h-auto rounded-none p-0 pb-0"
						>
							{categories.map((cat) => (
								<TabsTrigger
									key={cat}
									value={cat}
									className="flex-none pb-3 pt-0 px-0 text-xs sm:text-sm cursor-pointer data-active:font-semibold"
								>
									{cat}
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
						{remainingPosts.map((post) => (
							<Link
								key={post.id}
								href={`/blog/${post.slug}`}
								className="group rounded-xl border border-border/75 bg-card overflow-hidden flex flex-col justify-between transition-colors hover:border-foreground/30"
							>
								<div>
									<div className="relative aspect-[16/10] w-full bg-muted overflow-hidden">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={post.coverImage}
											alt={post.title}
											loading="lazy"
											className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
										/>
									</div>

									<div className="p-6">
										<div className="flex items-center justify-between gap-2 font-mono text-[11px] mb-3">
											<span className="font-bold uppercase tracking-wider text-forest-surface">
												{post.category}
											</span>
											<span className="text-muted-foreground">
												{post.readTimeMinutes} min read
											</span>
										</div>

										<h3 className="text-base sm:text-lg font-medium font-heading tracking-normal text-foreground leading-snug mb-2.5 group-hover:text-forest-surface transition-colors">
											{post.title}
										</h3>
										<p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
											{post.excerpt}
										</p>
									</div>
								</div>

								<div className="px-6 py-4 border-t border-border/60 flex items-center justify-between text-xs">
									<span className="font-medium text-foreground">{post.authorName}</span>
									<span className="font-mono text-muted-foreground">{post.publishedAt}</span>
								</div>
							</Link>
						))}
					</div>
				</div>
			</section>

			<CtaSection />
		</div>
	);
}

export default BlogArchiveView;
