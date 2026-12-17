import { notFound } from "next/navigation";
import {
  getAllJobs,
  getJobRecordBySlug,
  type JobPostingRecord,
} from "@workspace/db";
import { JobEditor } from "@/components/job-editor";

export const dynamic = "force-dynamic";

function makeBlankJob(nextOrder: number): JobPostingRecord {
  const num = String(nextOrder).padStart(2, "0");
  return {
    id: `job-${num}-${Date.now().toString().slice(-3)}`,
    slug: `operations-specialist-${num}-${Date.now().toString().slice(-3)}`,
    number: num,
    title: "",
    department: "Customer Experience",
    hub: "Remote",
    workModel: "Remote",
    shift: "24/7 Follow-the-Sun",
    experienceBand: "2–4 Years",
    employmentType: "Full-Time",
    compensationRange: "Competitive + KPI Bonus",
    status: "published",
    summary: "",
    overview: "",
    responsibilities: ["Deliver SLA-aligned customer operations across queues."],
    requirements: ["2+ years enterprise customer operations experience."],
    benefits: ["Paid Aura Academy onboarding", "Performance incentives"],
    screeningQuestions: ["What is your earliest available start date?"],
    postedAt: new Date().toISOString().slice(0, 10),
  };
}

export default async function CareerRoleEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const webAppUrl =
    process.env.WEB_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_WEB_URL?.trim() ||
    "http://localhost:3000";

  const all = await getAllJobs({ includeAllStatuses: true });
  const existingDepartments = Array.from(new Set(all.map((j) => j.department)));
  const existingHubs = Array.from(new Set(all.map((j) => j.hub)));
  const existingWorkModels = Array.from(new Set(all.map((j) => j.workModel)));
  const existingShifts = Array.from(new Set(all.map((j) => j.shift)));

  if (slug === "new") {
    return (
      <JobEditor
        initialJob={makeBlankJob(all.length + 1)}
        isNew
        webAppUrl={webAppUrl}
        existingDepartments={existingDepartments}
        existingHubs={existingHubs}
        existingWorkModels={existingWorkModels}
        existingShifts={existingShifts}
      />
    );
  }

  const job = await getJobRecordBySlug(slug, { includeAllStatuses: true });
  if (!job) notFound();

  return (
    <JobEditor
      initialJob={job}
      isNew={false}
      webAppUrl={webAppUrl}
      existingDepartments={existingDepartments}
      existingHubs={existingHubs}
      existingWorkModels={existingWorkModels}
      existingShifts={existingShifts}
    />
  );
}
