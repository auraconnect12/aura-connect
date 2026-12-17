import { CapacityPlannerView } from "@/components/marketing/tools/capacity-planner-view";

export const metadata = {
	title: "Erlang-C Workforce & Shift Capacity Planner | Aura BPO",
	description:
		"Calculate exact contact center FTEs using stable Erlang-C queuing math, shrinkage, occupancy caps, and 24-hour arrival curves.",
};

export default function CapacityPlannerPage() {
	return <CapacityPlannerView />;
}
