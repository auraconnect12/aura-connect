import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { SiteSettingsPayload } from "@workspace/db";
import { ServiceDetailView } from "@/components/marketing/services";
import { getCachedSection, getCachedServiceById, getCachedServices } from "@/lib/cms/server";

interface ServicePageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const services = await getCachedServices();
	return services.map((service) => ({
		slug: service.id,
	}));
}

export async function generateMetadata({
	params,
}: ServicePageProps): Promise<Metadata> {
	const { slug } = await params;
	const service = await getCachedServiceById(slug);
	if (!service) {
		return { title: "Service Not Found | Aura BPO" };
	}
	return {
		title: `${service.title} | Aura BPO Services`,
		description: service.description,
	};
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
	const { slug } = await params;
	const [catalog, settings] = await Promise.all([
		getCachedServices(),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);
	if (settings?.visibility?.pages?.services === false) notFound();
	const currentIndex = catalog.findIndex((s) => s.id === slug);

	if (currentIndex === -1) {
		notFound();
	}

	const service = catalog[currentIndex]!;
	const prevIndex = (currentIndex - 1 + catalog.length) % catalog.length;
	const nextIndex = (currentIndex + 1) % catalog.length;

	return (
		<ServiceDetailView
			service={service}
			prevService={catalog[prevIndex]!}
			nextService={catalog[nextIndex]!}
			showEstimator={settings?.visibility?.servicesSections?.estimator !== false}
			showCapacityPlanner={settings?.visibility?.pages?.capacityPlanner !== false}
			showSecurity={settings?.visibility?.pages?.security !== false}
		/>
	);
}
