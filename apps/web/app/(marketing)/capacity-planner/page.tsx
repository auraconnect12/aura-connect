import { notFound } from "next/navigation";
import type {
	CapacityPlannerPagePayload,
	SiteSettingsPayload,
} from "@workspace/db";
import { CapacityPlannerView } from "@/components/marketing/tools/capacity-planner-view";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Erlang-C Workforce & Shift Capacity Planner",
	description:
		"Estimate contact center staffing requirements using Erlang-C queuing math, shrinkage, occupancy limits, and 24-hour contact volume curves.",
};

export default async function CapacityPlannerPage() {
	const [plannerConfig, settings] = await Promise.all([
		getCachedSection<CapacityPlannerPagePayload>("tools.capacityPlanner"),
		getCachedSection<SiteSettingsPayload>("site.settings"),
	]);

	if (settings?.visibility?.pages?.capacityPlanner === false) {
		notFound();
	}

	return <CapacityPlannerView content={plannerConfig} />;
}
