import type { CapacityPlannerPagePayload } from "@workspace/db";
import { CapacityPlannerView } from "@/components/marketing/tools/capacity-planner-view";
import { getCachedSection } from "@/lib/cms/server";

export const metadata = {
	title: "Erlang-C Workforce & Shift Capacity Planner | Aura BPO",
	description:
		"Calculate exact contact center FTEs using stable Erlang-C queuing math, shrinkage, occupancy caps, and 24-hour arrival curves.",
};

export default async function CapacityPlannerPage() {
	const plannerConfig = await getCachedSection<CapacityPlannerPagePayload>(
		"tools.capacityPlanner"
	);
	return <CapacityPlannerView content={plannerConfig} />;
}
