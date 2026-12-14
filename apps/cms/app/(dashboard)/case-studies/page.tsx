import { getAllCaseStudies } from "@workspace/db";
import { CaseStudiesManager } from "@/components/case-studies-manager";

export const dynamic = "force-dynamic";

export default async function CmsCaseStudiesPage() {
  const items = await getAllCaseStudies({ includeUnpublished: true });
  return <CaseStudiesManager initialItems={items} />;
}
