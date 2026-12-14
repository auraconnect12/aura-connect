import { notFound } from "next/navigation";
import {
  getAllIndustries,
  getIndustryRecordBySlug,
  type IndustryRecord,
} from "@workspace/db";
import { IndustryEditor } from "@/components/industry-editor";

export const dynamic = "force-dynamic";

function makeBlankIndustry(nextOrder: number): IndustryRecord {
  const num = String(nextOrder).padStart(2, "0");
  return {
    id: `ind-${num}-${Date.now().toString().slice(-3)}`,
    slug: `sector-${num}-${Date.now().toString().slice(-3)}`,
    number: num,
    title: "",
    tagline: "",
    heroHeadline: "",
    overview: "",
    complianceStandards: ["SOC-2 Type II", "ISO 27001"],
    keyMetrics: [{ value: "99.4%", label: "QA calibration score" }],
    workflows: [
      {
        title: "Dedicated Operational Team",
        detail: "Calibrated workflow delivery with strict SLA monitoring.",
        slaTarget: "< 45s SLA",
      },
    ],
    recommendedServices: ["customer-experience"],
    deploymentWindow: "14 Days",
    dotColor: "#17ACBA",
    sortOrder: nextOrder,
    published: true,
  };
}

export default async function IndustryDetailEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";

  if (slug === "new") {
    const all = await getAllIndustries({ includeUnpublished: true });
    return (
      <IndustryEditor
        initialIndustry={makeBlankIndustry(all.length + 1)}
        isNew
        webAppUrl={webAppUrl}
      />
    );
  }

  const ind = await getIndustryRecordBySlug(slug);
  if (!ind) notFound();

  return <IndustryEditor initialIndustry={ind} isNew={false} webAppUrl={webAppUrl} />;
}
