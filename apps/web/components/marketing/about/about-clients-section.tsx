import * as React from "react";
import {
	Logo01,
	Logo02,
	Logo03,
	Logo04,
	Logo05,
} from "@/components/marketing/home/logo-cloud-logos";

// Uses the same client logo set as the Home page so brand proof stays consistent.
const CLIENT_LOGOS = [Logo01, Logo02, Logo03, Logo04, Logo05];

export function AboutClientsSection() {
	return (
		<section className="w-full border-y border-border/40 bg-muted/20 py-12 sm:py-16">
			<div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 text-center">
				<h2 className="text-xs sm:text-sm font-medium tracking-[0.015em] text-foreground/80 font-heading mb-8 sm:mb-10">
					Trusted by operations leaders at high-growth and enterprise brands
				</h2>

				<div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14 lg:gap-x-16 text-foreground">
					{CLIENT_LOGOS.map((Logo, index) => (
						<Logo
							key={index}
							className="h-7 sm:h-8 w-auto opacity-80 transition-opacity duration-300 hover:opacity-100"
						/>
					))}
				</div>
			</div>
		</section>
	);
}

export default AboutClientsSection;
