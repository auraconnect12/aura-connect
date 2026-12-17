import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import type { HomeClientLogoItem, HomeLogoCloudPayload } from "@workspace/db";
import { PRESET_LOGO_COMPONENTS } from "./logo-cloud-logos";

const DEFAULT_LOGOS: HomeClientLogoItem[] = [
	{ id: "logo-1", name: "Apex", imageUrl: "", presetKey: "logo01", showOnAbout: true, active: true },
	{ id: "logo-2", name: "Vertex", imageUrl: "", presetKey: "logo02", showOnAbout: true, active: true },
	{ id: "logo-3", name: "Pulse", imageUrl: "", presetKey: "logo03", showOnAbout: true, active: true },
	{ id: "logo-4", name: "Lumina", imageUrl: "", presetKey: "logo04", showOnAbout: true, active: true },
	{ id: "logo-5", name: "Stratos", imageUrl: "", presetKey: "logo05", showOnAbout: true, active: true },
	{ id: "logo-6", name: "Echo", imageUrl: "", presetKey: "logo06", showOnAbout: false, active: true },
	{ id: "logo-7", name: "Solis", imageUrl: "", presetKey: "logo07", showOnAbout: false, active: true },
	{ id: "logo-8", name: "Kinetic", imageUrl: "", presetKey: "logo08", showOnAbout: false, active: true },
	{ id: "logo-9", name: "Nova", imageUrl: "", presetKey: "logo09", showOnAbout: false, active: true },
];

/**
 * Packs any count N >= 1 of tiles cleanly into 12-column rows so there are
 * never orphan cells or empty dead grid holes on small or uneven logo counts.
 */
function getAdaptiveTileSpan(index: number, total: number): string {
	if (total === 1) return "col-span-12";
	const mod = total % 3;
	if (mod === 0) {
		return "col-span-6 sm:col-span-4";
	}
	if (mod === 2) {
		if (index >= total - 2) return "col-span-6";
		return "col-span-6 sm:col-span-4";
	}
	// mod === 1 and total >= 4: pack last 4 items into two symmetric 2-column rows
	if (index >= total - 4) return "col-span-6";
	return "col-span-6 sm:col-span-4";
}

export function ClientLogoMark({
	logo,
	className = "h-8.5 sm:h-10 lg:h-11 w-auto max-w-[85%]",
}: {
	logo: HomeClientLogoItem;
	className?: string;
}) {
	if (logo.imageUrl?.trim()) {
		return (
			/* eslint-disable-next-line @next/next/no-img-element */
			<img
				src={logo.imageUrl}
				alt={logo.name}
				className={`${className} object-contain transition-transform duration-300 group-hover:scale-105`}
			/>
		);
	}

	const PresetSvg = logo.presetKey
		? PRESET_LOGO_COMPONENTS[logo.presetKey]
		: undefined;
	if (PresetSvg) {
		return (
			<PresetSvg
				className={`${className} transition-transform duration-300 group-hover:scale-105`}
			/>
		);
	}

	return (
		<span className="font-heading text-sm sm:text-base font-bold uppercase tracking-[0.14em] text-foreground/85 text-center transition-transform duration-300 group-hover:scale-105">
			{logo.name}
		</span>
	);
}

export function LogoCloudSection({
	content,
}: {
	content?: HomeLogoCloudPayload;
}) {
	const activeLogos = (content?.logos ?? DEFAULT_LOGOS).filter(
		(l) => l.active !== false && (l.name.trim() || l.imageUrl.trim() || l.presetKey)
	);
	const headline =
		content?.cardHeadline ||
		"Trusted by leading teams & enterprise brands worldwide";
	const description =
		content?.cardDescription ||
		"Delivering 24/7 mission-critical customer operations, technical helpdesk, and verified enterprise compliance.";
	const ctaLabel = content?.cardCtaLabel || "View client outcomes";
	const ctaHref = content?.cardCtaHref || "/case-studies";

	return (
		<section
			id="clients"
			className="w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24 scroll-mt-20"
		>
			{activeLogos.length === 0 ? (
				<div className="mx-auto max-w-7xl xl:max-w-[1480px] rounded-2xl bg-forest-surface p-7 sm:p-10 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
					<div className="max-w-2xl">
						<h2 className="font-bold text-xl sm:text-2xl tracking-[-0.005em] text-white font-heading leading-[1.3] mb-2">
							{headline}
						</h2>
						<p className="text-xs sm:text-sm leading-relaxed text-forest-muted font-normal">
							{description}
						</p>
					</div>
					<Link
						href={ctaHref}
						className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm sm:text-base font-semibold text-primary-foreground whitespace-nowrap shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px w-fit shrink-0"
					>
						<span>{ctaLabel}</span>
						<HugeiconsIcon
							icon={ArrowUpRight01Icon}
							strokeWidth={2.2}
							className="size-4 shrink-0"
						/>
					</Link>
				</div>
			) : (
				<div className="mx-auto grid max-w-7xl xl:max-w-[1480px] grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
					{/* ── Highlight CTA Card (Automatically matches right grid height) ── */}
					<div className="lg:col-span-4 flex flex-col justify-between rounded-2xl bg-forest-surface p-6 sm:p-7 lg:p-8 text-white shadow-md">
						<div>
							<h2 className="font-bold text-xl sm:text-[1.3rem] lg:text-[1.4rem] tracking-[-0.005em] text-white font-heading leading-[1.32] mb-3">
								{headline}
							</h2>
							<p className="text-xs sm:text-sm leading-relaxed text-forest-muted font-normal mb-8">
								{description}
							</p>
						</div>

						<Link
							href={ctaHref}
							className="mt-auto inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 sm:px-6 text-sm sm:text-base font-semibold text-primary-foreground whitespace-nowrap shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px w-fit max-sm:w-full cursor-pointer"
						>
							<span className="whitespace-nowrap">{ctaLabel}</span>
							<HugeiconsIcon
								icon={ArrowUpRight01Icon}
								strokeWidth={2.2}
								className="size-4 sm:size-4.5 shrink-0"
							/>
						</Link>
					</div>

					{/* ── Adaptive 12-Column Logo Tile Matrix ── */}
					<div className="lg:col-span-8 grid grid-cols-12 gap-4 lg:gap-5 items-stretch">
						{activeLogos.map((logo, index) => (
							<div
								key={logo.id}
								className={`group flex min-h-28 sm:min-h-32 lg:min-h-34 w-full items-center justify-center rounded-2xl bg-muted/70 dark:bg-muted/40 p-5 sm:p-6 text-foreground transition-all duration-300 hover:bg-muted ${getAdaptiveTileSpan(index, activeLogos.length)}`}
							>
								<ClientLogoMark logo={logo} />
							</div>
						))}
					</div>
				</div>
			)}
		</section>
	);
}

export default LogoCloudSection;
