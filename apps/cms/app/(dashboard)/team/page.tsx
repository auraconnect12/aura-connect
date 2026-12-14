import { getAllTeamMembers } from "@workspace/db";
import { TeamManager } from "@/components/team-manager";

export const dynamic = "force-dynamic";

export default async function CmsTeamPage() {
  const items = await getAllTeamMembers({ includeUnpublished: true });
  return <TeamManager initialItems={items} />;
}
