import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Tick01Icon } from "@hugeicons/core-free-icons";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb";
import { CtaSection } from "@/components/marketing/home/cta-section";
import type { BlogPostRecord } from "@/lib/cms/types";

interface BlogPostViewProps {
	post: BlogPostRecord;
	relatedPosts: BlogPostRecord[];
}

export function BlogPostView({ post, relatedPosts }: BlogPostViewProps) {
	return (
		<div className="flex flex-col w-full overflow-hidden">
			<article className="w-full bg-background pt-10 sm:pt-14 pb-16 sm:pb-24 border-b border-border/60">
				<div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
					<Breadcrumb className="mb-8">
						<BreadcrumbList className="font-mono text-xs">
							<BreadcrumbItem>
								<BreadcrumbLink render={<Link href="/blog" />}>
									Insights
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<span>{post.category}</span>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbPage className="font-semibold truncate max-w-[220px] sm:max-w-md">
									{post.title}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					{/* Header */}
					<header className="mb-10">
						<div className="flex flex-wrap items-center gap-3 font-mono text-xs mb-4">
							<span className="font-bold uppercase tracking-wider text-forest-surface">
								{post.category}
							</span>
							<span className="text-border">•</span>
							<span className="text-muted-foreground">{post.publishedAt}</span>
							<span className="text-border">•</span>
							<span className="text-muted-foreground">
								{post.readTimeMinutes} min read
							</span>
						</div>

						<h1 className="text-2xl sm:text-3xl lg:text-[2.4rem] font-bold font-heading tracking-[-0.005em] text-foreground leading-[1.18] mb-5">
							{post.title}
						</h1>

						<p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-6">
							{post.excerpt}
						</p>

						<div className="pt-4 border-t border-border/60 text-sm">
							<span className="font-bold text-foreground">{post.authorName}</span>
							<span className="text-muted-foreground"> · {post.authorRole}</span>
						</div>
					</header>

					{/* Cover Image */}
					<div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-border/75 bg-muted mb-10">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={post.coverImage}
							alt={post.title}
							className="h-full w-full object-cover"
						/>
					</div>

					{/* Key Takeaways Box */}
					<div className="rounded-xl border border-border/75 bg-muted/25 p-6 sm:p-7 mb-10">
						<span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-forest-surface block mb-4">
							Executive Takeaways
						</span>
						<ul className="space-y-3">
							{post.keyTakeaways.map((point) => (
								<li key={point} className="flex items-start gap-2.5 text-sm sm:text-base">
									<HugeiconsIcon
										icon={Tick01Icon}
										strokeWidth={2.2}
										className="size-4 text-forest-surface shrink-0 mt-1"
									/>
									<span className="text-foreground/90 leading-relaxed">{point}</span>
								</li>
							))}
						</ul>
					</div>

					{/* Article Sections */}
					<div className="space-y-9">
						{post.sections.map((section) => (
							<section key={section.heading} className="space-y-4">
								<h2 className="text-xl sm:text-2xl font-medium font-heading tracking-normal text-foreground">
									{section.heading}
								</h2>
								{section.paragraphs.map((p, idx) => (
									<p
										key={idx}
										className="text-base sm:text-[1.0625rem] text-muted-foreground leading-[1.75]"
									>
										{p}
									</p>
								))}
							</section>
						))}
					</div>
				</div>
			</article>

			{/* ── Related Playbooks ── */}
			<section className="w-full py-16 sm:py-20 bg-muted/20 border-b border-border/60">
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
					<div className="flex items-center justify-between mb-8">
						<h2 className="text-xl font-medium font-heading tracking-normal text-foreground">
							More Operational Playbooks
						</h2>
						<Link
							href="/blog"
							className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-forest-surface"
						>
							<span>All Insights</span>
							<HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="size-4" />
						</Link>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{relatedPosts.map((item) => (
							<Link
								key={item.id}
								href={`/blog/${item.slug}`}
								className="group rounded-xl border border-border/75 bg-card p-6 hover:border-foreground/30 transition-colors flex flex-col justify-between"
							>
								<div>
									<span className="font-mono text-[11px] font-bold uppercase tracking-wider text-forest-surface block mb-2">
										{item.category} · {item.readTimeMinutes} min
									</span>
									<h3 className="text-base font-medium font-heading tracking-normal text-foreground group-hover:text-forest-surface transition-colors mb-2">
										{item.title}
									</h3>
								</div>
								<span className="text-xs font-mono text-muted-foreground mt-4 block">
									{item.publishedAt}
								</span>
							</Link>
						))}
					</div>
				</div>
			</section>

			<CtaSection />
		</div>
	);
}

export default BlogPostView;
