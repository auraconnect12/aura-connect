import * as React from "react";
import type { HomeClientLogoItem, HomeLogoCloudPayload } from "@workspace/db";
import { ClientLogoMark } from "@/components/marketing/home/logo-cloud-section";

const FALLBACK_ABOUT_LOGOS: HomeClientLogoItem[] = [
	{ id: "logo-1", name: "Apex", imageUrl: "", presetKey: "logo01", showOnAbout: true, active: true },
	{ id: "logo-2", name: "Vertex", imageUrl: "", presetKey: "logo02", showOnAbout: true, active: true },
	{ id: "logo-3", name: "Pulse", imageUrl: "", presetKey: "logo03", showOnAbout: true, active: true },
	{ id: "logo-4", name: "Lumina", imageUrl: "", presetKey: "logo04", showOnAbout: true, active: true },
	{ id: "logo-5", name: "Stratos", imageUrl: "", presetKey: "logo05", showOnAbout: true, active: true },
];

export function AboutClientsSection({
	content,
}: {
	content?: HomeLogoCloudPayload;
}) {
	const logos = (content?.logos ?? FALLBACK_ABOUT_LOGOS).filter(
		(l) => l.active !== false && l.showOnAbout !== false
	);

	if (logos.length === 0) {
		return null;
	}

	const heading =
		content?.aboutStripHeading ||
		"Trusted by operations leaders at high-growth and enterprise brands";

	return (
		<section className="w-full border-y border-border/40 bg-muted/20 py-12 sm:py-16">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 text-center">
				<h2 className="text-xs sm:text-sm font-medium tracking-[0.015em] text-foreground/80 font-heading mb-8 sm:mb-10">
					{heading}
				</h2>

				<div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14 lg:gap-x-16 text-foreground">
					{logos.map((logo) => (
						<div key={logo.id} className="group flex items-center justify-center">
							<ClientLogoMark
								logo={logo}
								className="h-7 sm:h-8 w-auto opacity-80 transition-opacity duration-300 group-hover:opacity-100"
							/>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export default AboutClientsSection;
