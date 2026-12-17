import { notFound } from "next/navigation";
import {
  getAllCaseStudies,
  getAllIndustries,
  getAllServices,
  getCaseStudyRecordBySlug,
  type CaseStudyItemRecord,
} from "@workspace/db";
import { CaseStudyEditor } from "@/components/case-study-editor";

export const dynamic = "force-dynamic";

function makeBlankCaseStudy(nextOrder: number): CaseStudyItemRecord {
  const num = String(nextOrder).padStart(2, "0");
  return {
    id: `cs-${num}-${Date.now().toString().slice(-3)}`,
    slug: `client-outcome-${num}-${Date.now().toString().slice(-3)}`,
    number: num,
    company: "",
    industry: "Fintech & Banking",
    practice: "Customer Experience",
    title: "",
    summary: "",
    headlineStat: "98.4%",
    headlineLabel: "Verified CSAT",
    deploymentTime: "14 Days",
    podSize: "20 FTE Dedicated Team",
    challenge: "",
    solutionArchitecture: "",
    beforeAfterMetrics: [
      { metric: "First-Contact Resolution", before: "72%", after: "95%", delta: "+23 pts" },
    ],
    quote: "",
    author: "",
    role: "",
    sortOrder: nextOrder,
    published: true,
  };
}

export default async function CaseStudyDetailEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";

  const [allStudies, allIndustries, allServices] = await Promise.all([
    getAllCaseStudies({ includeUnpublished: true }),
    getAllIndustries({ includeUnpublished: true }),
    getAllServices({ includeUnpublished: true }),
  ]);

  const industryOptions = Array.from(
    new Set([...allIndustries.map((i) => i.title), ...allStudies.map((s) => s.industry)])
  );
  const practiceOptions = Array.from(
    new Set([...allServices.map((s) => s.title), ...allStudies.map((s) => s.practice)])
  );

  if (slug === "new") {
    return (
      <CaseStudyEditor
        initialStudy={makeBlankCaseStudy(allStudies.length + 1)}
        isNew
        webAppUrl={webAppUrl}
        industryOptions={industryOptions}
        practiceOptions={practiceOptions}
      />
    );
  }

  const study = await getCaseStudyRecordBySlug(slug);
  if (!study) notFound();

  return (
    <CaseStudyEditor
      initialStudy={study}
      isNew={false}
      webAppUrl={webAppUrl}
      industryOptions={industryOptions}
      practiceOptions={practiceOptions}
    />
  );
}
