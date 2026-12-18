import { notFound } from "next/navigation";
import {
	AboutHeroSection,
	AboutClientsSection,
	AboutMissionSection,
	AboutMetricsSection,
	AboutDeliverySection,
	AboutPrinciplesSection,
} from "@/components/marketing/about";
import { TeamSection } from "@/components/marketing/home/team-section";
import { TestimonialsSection } from "@/components/marketing/home/testimonials-section";
import { CtaSection } from "@/components/marketing/home/cta-section";
import {
	getCachedSection,
	getCachedTeamMembers,
	getCachedTestimonials,
	type AboutHeroPayload,
	type HomeCtaPayload,
} from "@/lib/cms/server";
import type {
	AboutStoryPayload,
	HomeLogoCloudPayload,
	SiteSettingsPayload,
} from "@workspace/db";

export const metadata = {
	title: "About Aura Connect BPO | Global Dedicated Outsourcing Teams",
	description:
		"Learn how Aura Connect builds dedicated global customer care, technical support, finance, and back-office teams with weekly QA reviews and transparent reporting.",
};

export default async function AboutPage() {
	const [aboutHero, aboutStory, logoCloud, cta, teamMembers, testimonials, settings] =
		await Promise.all([
			getCachedSection<AboutHeroPayload>("about.hero"),
			getCachedSection<AboutStoryPayload>("about.story"),
			getCachedSection<HomeLogoCloudPayload>("home.logoCloud"),
			getCachedSection<HomeCtaPayload>("home.cta"),
			getCachedTeamMembers(),
			getCachedTestimonials(),
			getCachedSection<SiteSettingsPayload>("site.settings"),
		]);

	if (settings?.visibility?.pages?.about === false) {
		notFound();
	}

	const vis = settings?.visibility?.aboutSections;

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* Section 1: Hero */}
			{vis?.hero !== false && (
				<AboutHeroSection
					badge={aboutHero.pillLabel}
					title={aboutHero.headline}
					description={aboutHero.subtext}
					primaryCtaText={aboutHero.primaryCta}
					secondaryCtaText={aboutHero.secondaryCta}
					imageSrc={aboutHero.imageUrl}
				/>
			)}

			{/* Section 2: Client proof strip */}
			{vis?.clients !== false && <AboutClientsSection content={logoCloud} />}

			{/* Section 3: Our story & operating model */}
			{vis?.mission !== false && <AboutMissionSection content={aboutStory} />}

			{/* Section 4: Operational ledger */}
			{vis?.metrics !== false && <AboutMetricsSection content={aboutStory} />}

			{/* Section 5: Follow-the-sun delivery & Aura Academy */}
			{vis?.delivery !== false && <AboutDeliverySection />}

			{/* Section 6: Principles */}
			{vis?.principles !== false && <AboutPrinciplesSection content={aboutStory} />}

			{/* Section 7: Operations leadership */}
			{vis?.team !== false && <TeamSection members={teamMembers} />}

			{/* Section 8: Client testimonials */}
			{vis?.testimonials !== false && <TestimonialsSection items={testimonials} />}

			{/* Section 9: Closing action card */}
			{vis?.cta !== false && <CtaSection content={cta} />}

			{/*
				Legacy mountain-halftone hero is preserved in
				@/components/marketing/about/about-hero-legacy.tsx
				(AboutHeroLegacy) and can be revisited later.
			*/}
		</div>
	);
}
