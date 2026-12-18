import { notFound } from "next/navigation";
import {
	ServicesHeroSection,
	ServicesCatalogSection,
	ServiceDeliverySection,
	ServiceDeploymentSection,
	ServiceFaqSection,
} from "@/components/marketing/services";
import { PodRoiEstimator } from "@/components/marketing/estimator/pod-roi-estimator";
import { CtaSection } from "@/components/marketing/home/cta-section";
import type {
	RoiEstimatorPagePayload,
	ServicesPagePayload,
	SiteSettingsPayload,
} from "@workspace/db";
import {
	getCachedSection,
	getCachedServices,
	type HomeCtaPayload,
} from "@/lib/cms/server";

export const metadata = {
	title: "BPO Services & Capabilities | Customer Care, UK Accountancy & Tech",
	description:
		"Explore Aura Connect's eight dedicated BPO practices: Customer Experience, Lead Generation, Technical Support, Back-Office, Finance, HR, Creative, and UK Accountancy.",
};

export default async function ServicesPage() {
	const [services, servicesPage, roiConfig, cta, settings] = await Promise.all([
		getCachedServices(),
		getCachedSection<ServicesPagePayload>("services.page"),
		getCachedSection<RoiEstimatorPagePayload>("tools.roiEstimator"),
		getCachedSection<HomeCtaPayload>("home.cta"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.services === false) {
		notFound();
	}

	const vis = settings?.visibility?.servicesSections;

	return (
		<div className="flex flex-col w-full overflow-hidden">
			{/* Section 1: Architectural Editorial Hero & Operations Mosaic */}
			{vis?.hero !== false && <ServicesHeroSection content={servicesPage} />}

			{/* Section 2: Filterable 7-Practice Catalog */}
			{vis?.catalog !== false && <ServicesCatalogSection services={services} />}

			{/* Section 3: Dark Forest Enterprise Operational Governance */}
			{vis?.delivery !== false && <ServiceDeliverySection content={servicesPage} />}

			{/* Section 4: 14-Day Launch Cadence */}
			{vis?.deployment !== false && <ServiceDeploymentSection content={servicesPage} />}

			{/* Section 5: Procurement & Operations FAQ */}
			{vis?.faq !== false && <ServiceFaqSection />}

			{/* Section 6: Interactive Pod & ROI Estimator */}
			{vis?.estimator !== false && <PodRoiEstimator content={roiConfig} />}

			{/* Section 7: Closing Enterprise Action Card */}
			{vis?.cta !== false && <CtaSection content={cta} />}
		</div>
	);
}
