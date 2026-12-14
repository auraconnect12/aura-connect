import { notFound } from "next/navigation";
import {
  getAllCaseStudies,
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

  if (slug === "new") {
    const all = await getAllCaseStudies({ includeUnpublished: true });
    return (
      <CaseStudyEditor
        initialStudy={makeBlankCaseStudy(all.length + 1)}
        isNew
        webAppUrl={webAppUrl}
      />
    );
  }

  const study = await getCaseStudyRecordBySlug(slug);
  if (!study) notFound();

  return (
    <CaseStudyEditor initialStudy={study} isNew={false} webAppUrl={webAppUrl} />
  );
}
