"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowUpRight01Icon,
  Delete02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import type {
  JobDepartment,
  JobHub,
  JobPostingRecord,
  JobStatus,
  ShiftSchedule,
  WorkModel,
} from "@workspace/db";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { deleteJobAction, upsertJobAction } from "@/lib/actions";

function ArrayListEditor({
  title,
  items,
  onChange,
  placeholder,
}: {
  title: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-heading text-base">
          {title} ({items.length})
        </CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, ""])}
          className="text-xs gap-1"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
          <span>Add Line</span>
        </Button>
      </CardHeader>
      <CardContent className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <Input
              value={item}
              placeholder={placeholder}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="text-destructive"
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-4" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function JobEditor({
  initialJob,
  isNew,
  webAppUrl,
}: {
  initialJob: JobPostingRecord;
  isNew: boolean;
  webAppUrl: string;
}) {
  const router = useRouter();
  const [form, setForm] = React.useState<JobPostingRecord>(initialJob);
  const [saving, setSaving] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: JobPostingRecord = {
        ...form,
        slug: form.slug.trim(),
        responsibilities: form.responsibilities.map((s) => s.trim()).filter(Boolean),
        requirements: form.requirements.map((s) => s.trim()).filter(Boolean),
        benefits: form.benefits.map((s) => s.trim()).filter(Boolean),
        screeningQuestions: form.screeningQuestions.map((s) => s.trim()).filter(Boolean),
      };
      const res = await upsertJobAction(payload);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Job Posting Saved" : "Save Notice",
        description: res.message,
      });
      if (res.ok && isNew) {
        router.push(`/careers/${payload.slug}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) {
      router.push("/careers");
      return;
    }
    const res = await deleteJobAction(form.id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Role Deleted" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      router.push("/careers");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="space-y-1.5">
          <Link
            href="/careers"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
            <span>Back to Careers Board</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
              {isNew ? "Post Open Operations Role" : `${form.number} — ${form.title || form.slug}`}
            </h1>
            <Badge variant={form.status === "published" ? "default" : "outline"}>
              {form.status}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <a
              href={`${webAppUrl}/careers/${form.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-muted"
            >
              <span>Preview Job Page</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </a>
          )}
          {!isNew && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              className="text-destructive hover:text-destructive text-xs gap-1.5"
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
              <span>Delete</span>
            </Button>
          )}
          <Button
            type="submit"
            disabled={saving}
            className="bg-primary text-primary-foreground hover:bg-primary-hover text-xs sm:text-sm"
          >
            {saving ? "Publishing..." : "Save & Publish Role"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="role" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="role">Role Details &amp; Schedule</TabsTrigger>
          <TabsTrigger value="scope">Responsibilities &amp; Requirements</TabsTrigger>
          <TabsTrigger value="screening">Benefits &amp; Screening Questions</TabsTrigger>
        </TabsList>

        <TabsContent value="role">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">Position Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <Label>Role Title</Label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>URL Slug</Label>
                  <Input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Department</Label>
                  <Select
                    value={form.department}
                    onValueChange={(v) =>
                      v && setForm({ ...form, department: v as JobDepartment })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Customer Experience">Customer Experience</SelectItem>
                      <SelectItem value="Technical Support">Technical Support</SelectItem>
                      <SelectItem value="Quality Assurance">Quality Assurance</SelectItem>
                      <SelectItem value="Sales & SDR">Sales &amp; SDR</SelectItem>
                      <SelectItem value="Back-Office Ops">Back-Office Ops</SelectItem>
                      <SelectItem value="Operations Leadership">Operations Leadership</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Hub</Label>
                  <Select
                    value={form.hub}
                    onValueChange={(v) => v && setForm({ ...form, hub: v as JobHub })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="New York">New York</SelectItem>
                      <SelectItem value="London">London</SelectItem>
                      <SelectItem value="Singapore">Singapore</SelectItem>
                      <SelectItem value="Manila">Manila</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Work Model</Label>
                  <Select
                    value={form.workModel}
                    onValueChange={(v) =>
                      v && setForm({ ...form, workModel: v as WorkModel })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="On-Site">On-Site</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                      <SelectItem value="Remote">Remote</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => v && setForm({ ...form, status: v as JobStatus })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Shift Schedule</Label>
                  <Select
                    value={form.shift}
                    onValueChange={(v) =>
                      v && setForm({ ...form, shift: v as ShiftSchedule })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Day Shift">Day Shift</SelectItem>
                      <SelectItem value="Rotational Shift">Rotational Shift</SelectItem>
                      <SelectItem value="24/7 Follow-the-Sun">24/7 Follow-the-Sun</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Experience Band</Label>
                  <Input
                    value={form.experienceBand}
                    onChange={(e) =>
                      setForm({ ...form, experienceBand: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Compensation Range</Label>
                  <Input
                    value={form.compensationRange}
                    onChange={(e) =>
                      setForm({ ...form, compensationRange: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Posted Date</Label>
                  <Input
                    value={form.postedAt}
                    onChange={(e) => setForm({ ...form, postedAt: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Summary (Job Card Subtitle)</Label>
                <Textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Full Role Overview</Label>
                <Textarea
                  rows={4}
                  required
                  value={form.overview}
                  onChange={(e) => setForm({ ...form, overview: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scope" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ArrayListEditor
            title="Key Responsibilities"
            items={form.responsibilities}
            onChange={(responsibilities) => setForm({ ...form, responsibilities })}
            placeholder="Deliver 98%+ CSAT across voice & chat..."
          />
          <ArrayListEditor
            title="Minimum Requirements"
            items={form.requirements}
            onChange={(requirements) => setForm({ ...form, requirements })}
            placeholder="2+ years SaaS/Fintech support experience..."
          />
        </TabsContent>

        <TabsContent value="screening" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ArrayListEditor
            title="Role Benefits"
            items={form.benefits}
            onChange={(benefits) => setForm({ ...form, benefits })}
            placeholder="Paid Aura Academy certification..."
          />
          <ArrayListEditor
            title="Candidate Screening Questions"
            items={form.screeningQuestions}
            onChange={(screeningQuestions) =>
              setForm({ ...form, screeningQuestions })
            }
            placeholder="Are you comfortable with rotational shifts?"
          />
        </TabsContent>
      </Tabs>
    </form>
  );
}
