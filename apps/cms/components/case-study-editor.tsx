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
import type { CaseStudyItemRecord } from "@workspace/db";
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
import { Switch } from "@workspace/ui/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { DynamicSelectInput } from "@/components/dynamic-select-input";
import { deleteCaseStudyAction, upsertCaseStudyAction } from "@/lib/actions";

export function CaseStudyEditor({
  initialStudy,
  isNew,
  webAppUrl,
  industryOptions = [],
  practiceOptions = [],
}: {
  initialStudy: CaseStudyItemRecord;
  isNew: boolean;
  webAppUrl: string;
  industryOptions?: string[];
  practiceOptions?: string[];
}) {
  const router = useRouter();
  const [form, setForm] = React.useState<CaseStudyItemRecord>(initialStudy);
  const [saving, setSaving] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: CaseStudyItemRecord = {
        ...form,
        slug: form.slug.trim(),
      };
      const res = await upsertCaseStudyAction(payload);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Case Study Saved" : "Save Notice",
        description: res.message,
      });
      if (res.ok && isNew) {
        router.push(`/case-studies/${payload.slug}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) {
      router.push("/case-studies");
      return;
    }
    const res = await deleteCaseStudyAction(form.id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Case Study Removed" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      router.push("/case-studies");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="space-y-1.5">
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
            <span>Back to Case Studies</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
              {isNew ? "New Verified Case Study" : `${form.number} — ${form.company || form.slug}`}
            </h1>
            <Badge variant={form.published ? "default" : "outline"}>
              {form.published ? "Published" : "Hidden"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <a
              href={`${webAppUrl}/case-studies/${form.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-muted"
            >
              <span>Preview Outcome</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </a>
          )}
          {!isNew && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              className="text-destructive text-xs gap-1.5"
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
            {saving ? "Publishing..." : "Save & Publish Case Study"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="narrative" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="narrative">Client Narrative &amp; Quote</TabsTrigger>
          <TabsTrigger value="ledger">Before / After Impact Ledger</TabsTrigger>
        </TabsList>

        <TabsContent value="narrative">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">Client Deployment Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Company Name</Label>
                  <Input
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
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
                <div className="space-y-1.5">
                  <Label>Industry Vertical</Label>
                  <DynamicSelectInput
                    value={form.industry}
                    onChange={(v) => setForm({ ...form, industry: v })}
                    options={[
                      "Fintech & Banking",
                      "SaaS & Enterprise Tech",
                      "HealthTech & MedTech",
                      "E-Commerce & Retail",
                      "UK Accountancy",
                      ...industryOptions,
                    ]}
                    placeholder="e.g. Insurance or PropTech"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Practice Line</Label>
                  <DynamicSelectInput
                    value={form.practice}
                    onChange={(v) => setForm({ ...form, practice: v })}
                    options={[
                      "Customer Experience",
                      "Technical Support",
                      "Back-Office Operations",
                      "UK Accountancy",
                      ...practiceOptions,
                    ]}
                    placeholder="e.g. Fraud Operations"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Headline Stat</Label>
                  <Input
                    value={form.headlineStat}
                    onChange={(e) => setForm({ ...form, headlineStat: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Stat Caption</Label>
                  <Input
                    value={form.headlineLabel}
                    onChange={(e) => setForm({ ...form, headlineLabel: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Team Size</Label>
                  <Input
                    value={form.podSize}
                    onChange={(e) => setForm({ ...form, podSize: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Case Study Title</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Executive Summary</Label>
                <Textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Operational Challenge</Label>
                  <Textarea
                    rows={4}
                    value={form.challenge}
                    onChange={(e) => setForm({ ...form, challenge: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Aura Solution Architecture</Label>
                  <Textarea
                    rows={4}
                    value={form.solutionArchitecture}
                    onChange={(e) =>
                      setForm({ ...form, solutionArchitecture: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="pt-3 border-t space-y-3">
                <Label className="font-mono text-xs uppercase text-primary">
                  Client Executive Quote
                </Label>
                <Textarea
                  rows={2}
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    value={form.author}
                    placeholder="Executive Author Name"
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                  />
                  <Input
                    value={form.role}
                    placeholder="Executive Title"
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t">
                <Switch
                  checked={form.published}
                  onCheckedChange={(checked) => setForm({ ...form, published: checked })}
                />
                <Label>Published on /case-studies outcomes hub</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ledger">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Before / After Metrics ({form.beforeAfterMetrics.length})
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    beforeAfterMetrics: [
                      ...form.beforeAfterMetrics,
                      { metric: "", before: "", after: "", delta: "" },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Row</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.beforeAfterMetrics.map((m, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-center rounded-xl border p-3 bg-muted/20">
                  <Input
                    className="sm:col-span-2"
                    value={m.metric}
                    placeholder="Metric Name"
                    onChange={(e) => {
                      const next = [...form.beforeAfterMetrics];
                      next[idx] = { ...m, metric: e.target.value };
                      setForm({ ...form, beforeAfterMetrics: next });
                    }}
                  />
                  <Input
                    value={m.before}
                    placeholder="Before"
                    onChange={(e) => {
                      const next = [...form.beforeAfterMetrics];
                      next[idx] = { ...m, before: e.target.value };
                      setForm({ ...form, beforeAfterMetrics: next });
                    }}
                  />
                  <Input
                    value={m.after}
                    placeholder="With Aura"
                    onChange={(e) => {
                      const next = [...form.beforeAfterMetrics];
                      next[idx] = { ...m, after: e.target.value };
                      setForm({ ...form, beforeAfterMetrics: next });
                    }}
                  />
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={m.delta}
                      placeholder="Delta"
                      onChange={(e) => {
                        const next = [...form.beforeAfterMetrics];
                        next[idx] = { ...m, delta: e.target.value };
                        setForm({ ...form, beforeAfterMetrics: next });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          beforeAfterMetrics: form.beforeAfterMetrics.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-destructive shrink-0"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  );
}
