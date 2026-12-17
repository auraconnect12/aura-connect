import { HeroSection } from "@/components/marketing/home/hero-section";
import { HeroV2Section } from "@/components/marketing/home/hero-v2";
import { LogoCloudSection } from "@/components/marketing/home/logo-cloud-section";
import { AboutSection } from "@/components/marketing/home/about-section";
import { ServicesCarouselSection } from "@/components/marketing/home/services-carousel-section";
import { HowItWorksSection } from "@/components/marketing/home/how-it-works-section";
import { IndustriesSection } from "@/components/marketing/home/industries-section";
import { EngagementModelsSection } from "@/components/marketing/home/engagement-models-section";
import { TeamSection } from "@/components/marketing/home/team-section";
import { TestimonialsSection } from "@/components/marketing/home/testimonials-section";
import { FaqSection } from "@/components/marketing/home/faq-section";
import { CtaSection } from "@/components/marketing/home/cta-section";
import type {
	HomeEngagementPayload,
	HomeExtrasPayload,
	HomeFaqsPayload,
	HomeLogoCloudPayload,
	SiteSettingsPayload,
} from "@workspace/db";
import { getCachedSection, getHomePageCmsData } from "@/lib/cms/server";
// import { ServicesSection } from "@/components/marketing/home/services-section";

export default async function HomePage() {
	const [homeData, logoCloud, extras, engagement, faqs, settings] = await Promise.all([
		getHomePageCmsData(),
		getCachedSection<HomeLogoCloudPayload>("home.logoCloud"),
		getCachedSection<HomeExtrasPayload>("home.extras"),
		getCachedSection<HomeEngagementPayload>("home.engagement"),
		getCachedSection<HomeFaqsPayload>("home.faqs"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	const { hero, about, howItWorks, cta, services, teamMembers, testimonials } = homeData;
	const vis = settings?.visibility?.homeSections;
	const heroVariant = settings?.visibility?.heroVariant ?? "v1";

	const carouselServices = services.map((service) => ({
		number: service.number,
		title: service.title,
		tag: service.tag,
		description: service.description,
		image: service.image,
		link: `/services/${service.id}`,
	}));

	return (
		<div className="flex flex-col">
			{/* Section 1: Hero (Version 2 Interactive Globe + Orbiting Cards, or Version 1) */}
			{vis?.hero !== false &&
				(heroVariant === "v2" ? (
					<HeroV2Section content={hero} />
				) : (
					<HeroSection content={hero} />
				))}

			{/* Section 2: Logo Cloud (Trusted by teams & companies) */}
			{vis?.logoCloud !== false && <LogoCloudSection content={logoCloud} />}

			{/* Section 3: About Us (Company Narrative, Value Pillars & Global Talent) */}
			{vis?.about !== false && <AboutSection content={about} />}

			{/* Section 4: Services Carousel Slider (Active) */}
			{vis?.services !== false && (
				<ServicesCarouselSection
					services={carouselServices}
					eyebrow={extras.servicesEyebrow}
					headline={extras.servicesHeadline}
					subtext={extras.servicesSubtext}
				/>
			)}

			{/* Section 5: How It Works (Dark On-Scroll Expanding Section) */}
			{vis?.howItWorks !== false && <HowItWorksSection content={howItWorks} />}

			{/* Section 6: Industries Node Tree Architecture */}
			{vis?.industries !== false && (
				<IndustriesSection
					eyebrow={extras.industriesEyebrow}
					headline={extras.industriesHeadline}
					subtext={extras.industriesSubtext}
					commandLabel={extras.industriesCommandLabel}
				/>
			)}

			{/* Section 7: Engagement Models (Edge-to-Edge Dark Hairline Grid) */}
			{vis?.engagementModels !== false && (
				<EngagementModelsSection
					models={engagement?.models}
					content={{
						eyebrow: extras.engagementEyebrow,
						headline: extras.engagementHeadline,
						subtext: extras.engagementSubtext,
					}}
				/>
			)}

			{/* Section 8: Operations Leadership & Talent */}
			{vis?.team !== false && (
				<TeamSection
					members={teamMembers}
					eyebrow={extras.teamEyebrow}
					headline={extras.teamHeadline}
					subtext={extras.teamSubtext}
				/>
			)}

			{/* Section 9: Words of Praise - Infinite Dual-Row Marquee */}
			{vis?.testimonials !== false && (
				<TestimonialsSection
					items={testimonials}
					eyebrow={extras.testimonialsEyebrow}
					headline={extras.testimonialsHeadline}
					subtext={extras.testimonialsSubtext}
				/>
			)}

			{/* Section 10: Frequently Asked Questions */}
			{vis?.faqs !== false && <FaqSection content={faqs} />}

			{/* Section 11: Final Enterprise Action Card */}
			{vis?.cta !== false && <CtaSection content={cta} />}

			{/* Section (Hidden / Preserved for future reference): Previous Grid Bevel Cards */}
			{/* <ServicesSection /> */}
		</div>
	);
}
