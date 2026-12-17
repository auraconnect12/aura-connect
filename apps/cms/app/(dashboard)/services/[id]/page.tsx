import { notFound } from "next/navigation";
import {
  getAllServices,
  getServiceRecordById,
  type BpoServiceRecord,
} from "@workspace/db";
import { ServiceEditor } from "@/components/service-editor";

export const dynamic = "force-dynamic";

function makeBlankService(nextOrder: number): BpoServiceRecord {
  const num = String(nextOrder).padStart(2, "0");
  return {
    id: `practice-${num}-${Date.now().toString().slice(-3)}`,
    number: num,
    category: "front-office",
    categoryLabel: "Front-Office & Growth",
    title: "",
    tag: "24/7 Dedicated Team • SLA Governed",
    description: "",
    image:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80",
    link: "",
    contactHref: "",
    metricLabel: "Target SLA",
    metricValue: "98.5%",
    slaSummary: "14 Days Launch",
    deliverables: ["Dedicated Team Onboarding", "Calibrated Weekly QA"],
    detailHeadline: "",
    longDescription: "",
    deploymentWindow: "14 Days",
    coverageWindow: "24/7/365",
    workflows: [
      {
        number: "01",
        title: "Core Operations Execution",
        description: "Dedicated workflow triage and SLA management.",
        slaTarget: "< 45s triage",
      },
    ],
    podRoles: [
      {
        code: "01 // EXECUTION",
        role: "Dedicated Specialists",
        focus: "Full-time aligned team members trained on your SOPs.",
      },
    ],
    impactMetrics: [
      { label: "Quality Adherence", baseline: "85% avg", withAura: "98.5% verified" },
    ],
    faqs: [
      {
        question: "How fast does this team launch?",
        answer: "Standard launch timeline is 14 business days.",
      },
    ],
    sortOrder: nextOrder,
    published: true,
  };
}

export default async function ServiceDetailEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";

  const all = await getAllServices({ includeUnpublished: true });
  const existingCategories = all.map((s) => ({
    value: s.category,
    label: s.categoryLabel,
  }));

  if (id === "new") {
    return (
      <ServiceEditor
        initialService={makeBlankService(all.length + 1)}
        isNew
        webAppUrl={webAppUrl}
        existingCategories={existingCategories}
      />
    );
  }

  const service = await getServiceRecordById(id);
  if (!service) notFound();

  return (
    <ServiceEditor
      initialService={service}
      isNew={false}
      webAppUrl={webAppUrl}
      existingCategories={existingCategories}
    />
  );
}
