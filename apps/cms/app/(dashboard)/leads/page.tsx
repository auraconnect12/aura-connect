import { listContactLeads } from "@workspace/db";
import { LeadsInbox } from "@/components/leads-inbox";

export const dynamic = "force-dynamic";

export default async function CmsLeadsPage() {
  const items = await listContactLeads();
  return <LeadsInbox initialItems={items} />;
}
